const express = require("express");
const bcrypt  = require("bcryptjs");
const db      = require("../db");
const { signToken, authRequired } = require("../middleware/auth");
const router  = express.Router();

/* POST /api/auth/signup */
router.post("/signup", (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: "Missing fields" });
  if (password.length < 4) return res.status(400).json({ error: "Password too short" });

  const exists = db.prepare("SELECT id FROM users WHERE email=? OR username=?").get(email, email);
  if (exists) return res.status(409).json({ error: "Email already registered" });

  const hash = bcrypt.hashSync(password, 10);
  const info = db.prepare("INSERT INTO users (username,email,name,password) VALUES (?,?,?,?)")
                 .run(email, email, name, hash);
  db.prepare("INSERT INTO preferences (user_id) VALUES (?)").run(info.lastInsertRowid);

  const token = signToken({ id: info.lastInsertRowid, email, name });
  res.json({ token, user: { id: info.lastInsertRowid, name, email, username: email } });
});

/* POST /api/auth/login */
router.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: "Missing credentials" });

  const user = db.prepare("SELECT * FROM users WHERE username=? OR email=?").get(username, username);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = signToken({ id: user.id, email: user.email, name: user.name });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, username: user.username }
  });
});

/* GET /api/auth/me */
router.get("/me", authRequired, (req, res) => {
  const user = db.prepare("SELECT id, username, email, name FROM users WHERE id=?").get(req.user.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ user });
});

module.exports = router;
