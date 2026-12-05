const router = require("express").Router();
const crypto = require("crypto");
const mongoose = require("mongoose");
const Sample = require("../models/Sample");
const Sign = require("../models/Sign");
const wrap = require("../utils/wrap");
const adminAuth = require("../utils/adminAuth");

const isValidSample = (s) =>
  Array.isArray(s) && s.length === 63 && s.every((n) => Number.isFinite(n));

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

// protyek sign-er APPROVED sample count (pending ginte dhora hoy na)
router.get(
  "/stats",
  wrap(async (req, res) => {
    const rows = await Sample.aggregate([
      { $match: { status: "approved" } },
      { $group: { _id: "$sign", count: { $sum: 1 } } },
    ]);
    const stats = {};
    rows.forEach((r) => (stats[r._id.toString()] = r.count));
    res.json(stats);
  })
);

// team-er data collection: ekshathe onek sample save (direct approved)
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
    const valid = samples.filter(isValidSample);
    if (valid.length === 0) return res.status(400).json({ message: "valid sample nei" });
    await Sample.insertMany(valid.map((landmarks) => ({ sign, landmarks, signer: signer || "team" })));
    res.status(201).json({ inserted: valid.length });
  })
);

// ---------- Module 2: community contribution ----------

// Deaf community-r member recording pathay -> status "pending" (admin approve na korle recognition-e jabe na)
router.post(
  "/contribute",
  wrap(async (req, res) => {
    const { sign, samples, signer, consent } = req.body;
    if (consent !== true) {
      return res.status(400).json({ message: "data use-er consent dite hobe" });
    }
    if (!mongoose.isValidObjectId(sign) || !Array.isArray(samples)) {
      return res.status(400).json({ message: "sign ar samples dite hobe" });
    }
    if (!(await Sign.exists({ _id: sign }))) {
      return res.status(404).json({ message: "sign paoa jai ni" });
    }
    const valid = samples.filter(isValidSample);
    if (valid.length < 10 || valid.length > 100) {
      return res.status(400).json({ message: "10 theke 100 ta valid sample lagbe" });
    }
    const batch = crypto.randomUUID();
    const name = String(signer || "").trim().slice(0, 60) || "anonymous";
    await Sample.insertMany(
      valid.map((landmarks) => ({ sign, landmarks, signer: name, status: "pending", batch }))
    );
    res.status(201).json({ inserted: valid.length, batch });
  })
);

// admin: pending contribution gulo batch kore (preview-er jonno gorh pose shoho)
router.get(
  "/pending",
  adminAuth,
  wrap(async (req, res) => {
    const rows = await Sample.find({ status: "pending", batch: { $ne: null } })
      .populate("sign", "bangla english type")
      .select("sign landmarks signer batch createdAt")
      .lean();

    const groups = new Map();
    for (const r of rows) {
      if (!r.sign) continue;
      let g = groups.get(r.batch);
      if (!g) {
        g = {
          batch: r.batch,
          sign: r.sign,
          signer: r.signer,
          createdAt: r.createdAt,
          count: 0,
          sum: new Array(63).fill(0),
        };
        groups.set(r.batch, g);
      }
      g.count += 1;
      r.landmarks.forEach((v, i) => (g.sum[i] += v));
    }

    const out = [...groups.values()]
      .map(({ sum, ...g }) => ({ ...g, pose: sum.map((v) => v / g.count) }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(out);
  })
);

// admin: ekta batch approve
router.patch(
  "/batch/:batch/approve",
  adminAuth,
  wrap(async (req, res) => {
    const r = await Sample.updateMany(
      { batch: req.params.batch, status: "pending" },
      { $set: { status: "approved" } }
    );
    res.json({ approved: r.modifiedCount });
  })
);

// admin: ekta pending batch reject (delete)
router.delete(
  "/batch/:batch",
  adminAuth,
  wrap(async (req, res) => {
    const r = await Sample.deleteMany({ batch: req.params.batch, status: "pending" });
    res.json({ deleted: r.deletedCount });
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