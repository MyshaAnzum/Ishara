const router = require("express").Router();
const Sign = require("../models/Sign");
const Sample = require("../models/Sample");
const wrap = require("../utils/wrap");

// sob sign
router.get(
  "/",
  wrap(async (req, res) => {
    const signs = await Sign.find().sort({ type: 1, order: 1, bangla: 1 }).lean();
    res.json(signs);
  })
);

// notun sign add
router.post(
  "/",
  wrap(async (req, res) => {
    const { bangla, english, type } = req.body;
    if (!bangla || !type) return res.status(400).json({ message: "bangla ar type dite hobe" });
    const exists = await Sign.findOne({ bangla: bangla.trim() });
    if (exists) return res.status(409).json({ message: "ei sign already ache" });
    const sign = await Sign.create({ bangla, english, type });
    res.status(201).json(sign);
  })
);

// sign + tar sample delete
router.delete(
  "/:id",
  wrap(async (req, res) => {
    await Sample.deleteMany({ sign: req.params.id });
    await Sign.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  })
);

module.exports = router;