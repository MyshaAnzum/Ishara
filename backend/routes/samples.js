const router = require("express").Router();
const mongoose = require("mongoose");
const Sample = require("../models/Sample");
const Sign = require("../models/Sign");
const wrap = require("../utils/wrap");

// recognition-er jonno sob approved sample
router.get(
  "/",
  wrap(async (req, res) => {
    const samples = await Sample.find({ status: "approved" })
      .select("sign landmarks -_id")
      .lean();
    res.json(samples);
  })
);

// protyek sign-er sample count
router.get(
  "/stats",
  wrap(async (req, res) => {
    const rows = await Sample.aggregate([{ $group: { _id: "$sign", count: { $sum: 1 } } }]);
    const stats = {};
    rows.forEach((r) => (stats[r._id.toString()] = r.count));
    res.json(stats);
  })
);

// ekshathe onek sample save
router.post(
  "/batch",
  wrap(async (req, res) => {
    const { sign, samples, signer } = req.body;
    if (!mongoose.isValidObjectId(sign) || !Array.isArray(samples) || samples.length === 0) {
      return res.status(400).json({ message: "sign ar samples dite hobe" });
    }
    if (!(await Sign.exists({ _id: sign }))) {
      return res.status(404).json({ message: "sign paoa jai ni" });
    }
    const valid = samples.filter(
      (s) => Array.isArray(s) && s.length === 63 && s.every((n) => Number.isFinite(n))
    );
    if (valid.length === 0) return res.status(400).json({ message: "valid sample nei" });
    await Sample.insertMany(valid.map((landmarks) => ({ sign, landmarks, signer: signer || "team" })));
    res.status(201).json({ inserted: valid.length });
  })
);

// ekta sign-er sob sample delete
router.delete(
  "/sign/:signId",
  wrap(async (req, res) => {
    const r = await Sample.deleteMany({ sign: req.params.signId });
    res.json({ deleted: r.deletedCount });
  })
);

module.exports = router;