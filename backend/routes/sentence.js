const router = require("express").Router();
const Sentence = require("../models/Sentence");
const wrap = require("../utils/wrap");

router.get(
  "/",
  wrap(async (req, res) => {
    const list = await Sentence.find().sort({ createdAt: -1 }).limit(10).lean();
    res.json(list);
  })
);

router.post(
  "/",
  wrap(async (req, res) => {
    const text = (req.body.text || "").trim();
    if (!text) return res.status(400).json({ message: "text khali" });
    const s = await Sentence.create({ text });
    res.status(201).json(s);
  })
);

router.delete(
  "/:id",
  wrap(async (req, res) => {
    await Sentence.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  })
);

module.exports = router;