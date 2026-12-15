const mongoose = require("mongoose");

const sentenceSchema = new mongoose.Schema(
  { text: { type: String, required: true, trim: true } },
  { timestamps: true }
);

module.exports = mongoose.model("Sentence", sentenceSchema);