const router = require("express").Router();

const { User } = require("../models");
const { requireAuth } = require("../middleware/auth");

const FIELDS = "name xp level streak";

// Global Leaderboard
router.get("/leaderboard", requireAuth, async (req, res) => {
  try {
    const users = await User.find({
      role: "LEARNER"
    })
      .select(FIELDS)
      .sort({ xp: -1 })
      .limit(20);

    res.json(users);

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

// Class-wise Leaderboard
router.get(
  "/leaderboard/class/:classId",
  requireAuth,
  async (req, res) => {
    try {
      const users = await User.find({
        classIds: req.params.classId
      })
        .select(FIELDS)
        .sort({ xp: -1 })
        .limit(20);

      res.json(users);

    } catch (error) {
      res.status(500).json({
        error: error.message
      });
    }
  }
);

// My Profile
router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("name xp level streak badges");

    res.json(user);

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

module.exports = router;