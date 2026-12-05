const mongoose = require("mongoose");

// ekta sample = ekta frame-er 21 ta hand landmark (x,y,z) = 63 ta number (normalized)
const sampleSchema = new mongoose.Schema(
  {
    sign: { type: mongoose.Schema.Types.ObjectId, ref: "Sign", required: true, index: true },
    landmarks: {
      type: [Number],
      required: true,
      validate: (v) => v.length === 63,
    },
    signer: { type: String, default: "team" },
    status: { type: String, enum: ["pending", "approved"], default: "approved" },
    // Module 2: community contribution-er ekta recording-er sob sample ek batch id-te thake
    batch: { type: String, default: null, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Sample", sampleSchema);