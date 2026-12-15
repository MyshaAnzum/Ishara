const router = require("express").Router();

const {
  Quiz,
  Question,
  Attempt,
  SignStat
} = require("../models");

const {
  requireAuth,
  requireRole
} = require("../middleware/auth");

const { awardXP } = require("../services/xp");
const { buildAdaptiveSet } = require("../services/adaptive");

const CONF_THRESHOLD = 0.75;

// Admin/Teacher: Create Quiz
router.post(
  "/",
  requireAuth,
  requireRole("ADMIN", "TEACHER"),
  async (req, res) => {
    try {
      const { title, timeLimit, classId } = req.body;

      if (!title || !title.trim()) {
        return res.status(400).json({
          error: "Quiz title is required"
        });
      }

      const quiz = await Quiz.create({
        title: title.trim(),
        timeLimit: timeLimit || 300,
        classId: classId || undefined
      });

      res.status(201).json(quiz);

    } catch (error) {
      res.status(500).json({
        error: error.message
      });
    }
  }
);

// Admin/Teacher: Get All Quizzes
router.get(
  "/",
  requireAuth,
  async (req, res) => {
    try {
      const quizzes = await Quiz.find()
        .sort({ createdAt: -1 });

      res.json(quizzes);

    } catch (error) {
      res.status(500).json({
        error: error.message
      });
    }
  }
);

// Admin/Teacher: Add Question
router.post(
  "/questions",
  requireAuth,
  requireRole("ADMIN", "TEACHER"),
  async (req, res) => {
    try {
      const {
        quizId,
        type,
        signLabel,
        mediaUrl,
        options,
        answer,
        difficulty
      } = req.body;

      if (!quizId || !type || !answer) {
        return res.status(400).json({
          error: "quizId, type and answer are required"
        });
      }

      if (!["MCQ", "CAMERA"].includes(type)) {
        return res.status(400).json({
          error: "Invalid question type"
        });
      }

      const quiz = await Quiz.findById(quizId);

      if (!quiz) {
        return res.status(404).json({
          error: "Quiz not found"
        });
      }

      if (type === "MCQ") {
        if (
          !Array.isArray(options) ||
          options.length < 2 ||
          !options.includes(answer)
        ) {
          return res.status(400).json({
            error: "Invalid MCQ options or answer"
          });
        }
      }

      const question = await Question.create({
        quizId,
        type,
        signLabel,
        mediaUrl,
        options: type === "MCQ" ? options : [],
        answer,
        difficulty: difficulty || 1
      });

      res.status(201).json(question);

    } catch (error) {
      res.status(500).json({
        error: error.message
      });
    }
  }
);

// Adaptive Timed Challenge — Member 1
router.get(
  "/challenge/adaptive",
  requireAuth,
  async (req, res) => {
    try {
      const qs = await buildAdaptiveSet(
        req.user.id,
        10
      );

      res.json({
        timeLimit: 120,
        questions: qs.map((q) => {
          const o = q.toObject();
          delete o.answer;
          return o;
        })
      });

    } catch (error) {
      res.status(500).json({
        error: error.message
      });
    }
  }
);

// Load Quiz
router.get(
  "/:id",
  requireAuth,
  async (req, res) => {
    try {
      const quiz = await Quiz.findById(req.params.id);

      if (!quiz) {
        return res.status(404).json({
          error: "Not found"
        });
      }

      const questions = await Question.find({
        quizId: quiz._id
      }).select("-answer");

      res.json({
        ...quiz.toObject(),
        questions
      });

    } catch (error) {
      res.status(500).json({
        error: error.message
      });
    }
  }
);

// Submit Quiz
router.post(
  "/submit",
  requireAuth,
  async (req, res) => {
    try {
      const {
        quizId,
        mode = "QUIZ",
        answers = []
      } = req.body;

      if (!Array.isArray(answers)) {
        return res.status(400).json({
          error: "Invalid answers"
        });
      }

      const questions = await Question.find({
        _id: {
          $in: answers.map((a) => a.questionId)
        }
      });

      const qMap = Object.fromEntries(
        questions.map((q) => [
          q._id.toString(),
          q
        ])
      );

      let score = 0;
      let xpEarned = 0;

      const review = [];

      for (const a of answers) {
        const q = qMap[a.questionId];

        if (!q) continue;

        const correct =
          q.type === "MCQ"
            ? a.selected === q.answer
            : a.predictedLabel === q.answer &&
              Number(a.confidence) >= CONF_THRESHOLD;

        if (correct) {
          score++;

          xpEarned +=
            10 * q.difficulty +
            (Number(a.timeMs) < 5000 ? 5 : 0);
        }

        await SignStat.findOneAndUpdate(
          {
            userId: req.user.id,
            sign: q.signLabel
          },
          {
            $inc: correct
              ? { correct: 1 }
              : { wrong: 1 }
          },
          {
            upsert: true
          }
        );

        review.push({
          questionId: q._id,
          correct,
          answer: q.answer
        });
      }

      await Attempt.create({
        userId: req.user.id,
        quizId: quizId || undefined,
        score,
        total: answers.length,
        xpEarned,
        mode
      });

      const reward = await awardXP(
        req.user.id,
        xpEarned
      );

      res.json({
        score,
        total: answers.length,
        xpEarned,
        review,
        ...reward
      });

    } catch (error) {
      res.status(500).json({
        error: error.message
      });
    }
  }
);

module.exports = router;
// Adaptive Timed Challenge
router.get("/challenge/adaptive", requireAuth, async (req, res) => {
  try {
    const qs = await buildAdaptiveSet(req.user.id, 10);

    res.json({
      timeLimit: 120,
      questions: qs.map((q) => {
        const o = q.toObject();
        delete o.answer;
        return o;
      }),
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});
