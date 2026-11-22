const router = require("express").Router();
const mongoose = require("mongoose");
const Attempt = require("../models/Attempt");
const Sign = require("../models/Sign");
const requireLearner = require("../utils/learner");
const wrap = require("../utils/wrap");

const PASS_SCORE = 70; // frontend-er utils/scoring.js-er PASS_SCORE-er sathe same rakho
const WEAK_BELOW = 60; // last 5 attempt-er gorh er niche hole "weak"
const LEARNED_PASSES = 2; // koyta bar pass korle "learned"
const GRAPH_DAYS = 14;

router.use(requireLearner);

// ekta practice attempt save
router.post(
  "/attempts",
  wrap(async (req, res) => {
    const { sign, score } = req.body;
    const n = Number(score);
    if (!mongoose.isValidObjectId(sign) || !Number.isFinite(n) || n < 0 || n > 100) {
      return res.status(400).json({ message: "valid sign ar score (0-100) dite hobe" });
    }
    if (!(await Sign.exists({ _id: sign }))) {
      return res.status(404).json({ message: "sign paoa jai ni" });
    }
    const a = await Attempt.create({
      learner: req.learnerId,
      sign,
      score: Math.round(n),
      passed: n >= PASS_SCORE,
      mode: "practice",
    });
    res.status(201).json({ _id: a._id, score: a.score, passed: a.passed });
  })
);

// progress dashboard-er sob data
router.get(
  "/me",
  wrap(async (req, res) => {
    const learner = req.learnerId;
    const since = new Date(Date.now() - GRAPH_DAYS * 86400000);

    const [perSignRaw, dailyRaw, recent] = await Promise.all([
      Attempt.aggregate([
        { $match: { learner } },
        { $sort: { createdAt: -1 } },
        {
          $group: {
            _id: "$sign",
            attempts: { $sum: 1 },
            sum: { $sum: "$score" },
            best: { $max: "$score" },
            passes: { $sum: { $cond: ["$passed", 1, 0] } },
            recent: { $push: "$score" }, // notun theke purano
            lastAt: { $first: "$createdAt" },
          },
        },
      ]),
      Attempt.aggregate([
        { $match: { learner, createdAt: { $gte: since } } },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "Asia/Dhaka" },
            },
            avg: { $avg: "$score" },
            attempts: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Attempt.find({ learner })
        .sort({ createdAt: -1 })
        .limit(15)
        .populate("sign", "bangla")
        .lean(),
    ]);

    let totalAttempts = 0;
    let totalScore = 0;
    const perSign = perSignRaw.map((r) => {
      totalAttempts += r.attempts;
      totalScore += r.sum;
      const last5 = r.recent.slice(0, 5);
      const recentAvg = last5.reduce((a, b) => a + b, 0) / last5.length;
      let status = "learning";
      if (r.passes >= LEARNED_PASSES) status = "learned";
      else if (r.attempts >= 2 && recentAvg < WEAK_BELOW) status = "weak";
      return {
        sign: r._id,
        attempts: r.attempts,
        best: r.best,
        passes: r.passes,
        recentAvg: Math.round(recentAvg),
        lastAt: r.lastAt,
        status,
      };
    });

    res.json({
      passScore: PASS_SCORE,
      summary: {
        totalAttempts,
        avgScore: totalAttempts ? Math.round(totalScore / totalAttempts) : 0,
        learned: perSign.filter((p) => p.status === "learned").length,
        weak: perSign.filter((p) => p.status === "weak").length,
      },
      perSign,
      daily: dailyRaw.map((d) => ({ date: d._id, avg: Math.round(d.avg), attempts: d.attempts })),
      recent,
    });
  })
);

module.exports = router;