const jwt = require("jsonwebtoken");
const SECRET = process.env.JWT_SECRET || "nutriai-dev-secret-change-in-prod";

function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: "30d" });
}

function authRequired(req, res, next) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing token" });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

module.exports = { signToken, authRequired, SECRET };
