module.exports = (req, res, next) => {
  const id = (req.header("x-learner-id") || "").trim();
  if (!/^[A-Za-z0-9-]{8,64}$/.test(id)) {
    return res.status(400).json({ message: "x-learner-id header lagbe" });
  }
  req.learnerId = id;
  next();
};