const crypto = require("crypto");


module.exports = (req, res, next) => {
  const expected = process.env.ADMIN_KEY;
  if (!expected) return res.status(503).json({ message: "ADMIN_KEY .env-e set kora nei" });
  const a = Buffer.from(req.header("x-admin-key") || "");
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ message: "admin key bhul" });
  }
  next();
};