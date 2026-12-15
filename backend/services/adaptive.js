const {
  SignStat,
  Attempt,
  Question
} = require("../models");


// Find Weak Signs
async function getWeakSigns(userId) {

  const stats = await SignStat.find({ userId });

  return stats

    .filter((s) => {

      const total = s.correct + s.wrong;

      return (
        total >= 2 &&
        s.correct / total < 0.6
      );

    })

    .map((s) => s.sign);
}


// Find Target Difficulty
async function getTargetDifficulty(userId) {

  const last = await Attempt.find({ userId })
    .sort({ createdAt: -1 })
    .limit(3);

  if (!last.length) return 1;

  const avg =
    last.reduce((sum, a) => {

      if (!a.total) return sum;

      return sum + a.score / a.total;

    }, 0) / last.length;


  return avg > 0.8
    ? 3
    : avg > 0.5
      ? 2
      : 1;
}


// Build Adaptive Question Set
async function buildAdaptiveSet(userId, count = 10) {

  const weak = await getWeakSigns(userId);

  const difficulty = await getTargetDifficulty(userId);


  // Select Weak Sign Questions
  const weakQs = weak.length

    ? await Question.find({
        signLabel: { $in: weak }
      }).limit(Math.ceil(count / 2))

    : [];


  // Select Remaining Questions
  const rest = await Question.find({

    difficulty,

    _id: {
      $nin: weakQs.map((q) => q._id)
    }

  }).limit(count - weakQs.length);


  // Combine and Shuffle
  return [...weakQs, ...rest]
    .sort(() => Math.random() - 0.5);
}


module.exports = {
  buildAdaptiveSet
};

