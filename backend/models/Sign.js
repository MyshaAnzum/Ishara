const mongoose = require("mongoose");

const signSchema = new mongoose.Schema(
  {
    bangla: { type: String, required: true, trim: true, unique: true },
    english: { type: String, default: "" },
    type: { type: String, enum: ["alphabet", "word", "phrase"], required: true },
    order: { type: Number, default: 999 },
    // Module 2: emergency phrase mode (ekta sign ek-er beshi category-te thakte pare)
    emergency: {
      type: [{ type: String, enum: ["hospital", "police", "market"] }],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Sign", signSchema);