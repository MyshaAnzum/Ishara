const mongoose = require("mongoose");


const attemptSchema = new mongoose.Schema(
  {
    learner: { type: String, required: true, index: true }, // Module 3-e user _id hobe
    sign: { type: mongoose.Schema.Types.ObjectId, ref: "Sign", required: true, index: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    passed: { type: Boolean, default: false },
    mode: { type: String, enum: ["practice", "quiz"], default: "practice" },
  },
  { timestamps: true }
);

attemptSchema.index({ learner: 1, createdAt: -1 });

module.exports = mongoose.model("Attempt", attemptSchema);