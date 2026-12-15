const router = require("express").Router();

const {
  Class,
  Quiz,
  Question,
  User
} = require("../models");

const {
  requireAuth,
  requireRole
} = require("../middleware/auth");

// Teacher: Create Class
router.post(
  "/",
  requireAuth,
  requireRole("TEACHER", "ADMIN"),
  async (req, res) => {
    try {
      const joinCode = Math.random()
        .toString(36)
        .slice(2, 8)
        .toUpperCase();

      const newClass = await Class.create({
        name: req.body.name,
        joinCode,
        teacherId: req.user.id
      });

      res.json(newClass);

    } catch (error) {
      res.status(500).json({
        error: error.message
      });
    }
  }
);

// Learner: Join Class
router.post(
  "/join",
  requireAuth,
  requireRole("LEARNER"),
  async (req, res) => {
    try {
      const cls = await Class.findOne({
        joinCode: req.body.joinCode
      });

      if (!cls) {
        return res.status(404).json({
          error: "Invalid code"
        });
      }

      await User.findByIdAndUpdate(
        req.user.id,
        {
          $addToSet: {
            classIds: cls._id
          }
        }
      );

      res.json({
        joined: cls.name
      });

    } catch (error) {
      res.status(500).json({
        error: error.message
      });
    }
  }
);

// Teacher: Assign Quiz
router.post(
  "/:classId/quizzes",
  requireAuth,
  requireRole("TEACHER"),
  async (req, res) => {
    try {
      const {
        title,
        timeLimit,
        questionIds = []
      } = req.body;

      const quiz = await Quiz.create({
        title,
        timeLimit,
        classId: req.params.classId
      });

      await Question.updateMany(
        {
          _id: {
            $in: questionIds
          }
        },
        {
          quizId: quiz._id
        }
      );

      res.json(quiz);

    } catch (error) {
      res.status(500).json({
        error: error.message
      });
    }
  }
);

// Teacher: Student Progress Dashboard
router.get(
  "/:classId/students",
  requireAuth,
  requireRole("TEACHER"),
  async (req, res) => {
    try {
      const students = await User.find({
        classIds: req.params.classId
      })
        .select("name xp level streak")
        .sort({ xp: -1 });

      res.json(students);

    } catch (error) {
      res.status(500).json({
        error: error.message
      });
    }
  }
);

module.exports = router;