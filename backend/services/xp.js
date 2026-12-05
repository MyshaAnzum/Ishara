const { User } = require("../models");

// Calculate Level
const levelFromXp = (xp) =>
  Math.floor(xp / 200) + 1;

// Check Same Day
const sameDay = (a, b) =>
  a.toDateString() === b.toDateString();

// Badge Rules
const BADGE_RULES = [
  {
    code: "FIRST_100",
    title: "Rising Star",
    test: (u) => u.xp >= 100
  },
  {
    code: "XP_1000",
    title: "Sign Master",
    test: (u) => u.xp >= 1000
  },
  {
    code: "STREAK_7",
    title: "7-Day Streak",
    test: (u) => u.streak >= 7
  },
  {
    code: "LEVEL_5",
    title: "Level 5",
    test: (u) => u.level >= 5
  }
];

// Award XP
async function awardXP(userId, amount) {

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  const now = new Date();

  // Daily Streak
  if (!user.lastActiveDate) {
    user.streak = 1;

  } else if (!sameDay(user.lastActiveDate, now)) {

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);

    user.streak = sameDay(
      user.lastActiveDate,
      yesterday
    )
      ? user.streak + 1
      : 1;
  }

  user.lastActiveDate = now;

  // XP and Level
  user.xp += amount;
  user.level = levelFromXp(user.xp);

  // Badge Checking
  const newBadges = [];

  for (const rule of BADGE_RULES) {
    if (
      rule.test(user) &&
      !user.badges.includes(rule.code)
    ) {
      user.badges.push(rule.code);
      newBadges.push(rule.title);
    }
  }

  await user.save();

  return {
    xp: user.xp,
    level: user.level,
    streak: user.streak,
    newBadges
  };
}

module.exports = {
  awardXP
};