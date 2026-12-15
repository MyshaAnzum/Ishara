const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { User } = require("../models");

// Generate Token
const makeToken = (u) =>
  jwt.sign(
    { id: u._id, role: u.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({
        error: "Invalid input"
      });
    }

    if (await User.findOne({ email })) {
      return res.status(409).json({
        error: "Email already used"
      });
    }

    // Admin self-registration not allowed
    const safeRole =
      role === "TEACHER" ? "TEACHER" : "LEARNER";

    const user = await User.create({
      name,
      email,
      role: safeRole,
      password: await bcrypt.hash(password, 10)
    });

    res.status(201).json({
      token: makeToken(user),
      user: {
        id: user._id,
        name,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (
      !user ||
      !(await bcrypt.compare(password, user.password))
    ) {
      return res.status(401).json({
        error: "Wrong email or password"
      });
    }

    res.json({
      token: makeToken(user),
      user: {
        id: user._id,
        name: user.name,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

module.exports = router;