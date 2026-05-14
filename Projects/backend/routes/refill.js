const express = require("express");
const db = require("../db");
const { authRequired } = require("../middleware/auth");
const router = express.Router();
router.use(authRequired);

/* GET /api/refill — list enabled refills */
router.get("/", (req, res) => {
  const rows = db.prepare(`
    SELECT r.product_id, r.enabled, r.frequency, p.name, p.price, p.img, p.unit, p.cat
    FROM refill r JOIN products p ON p.id = r.product_id
    WHERE r.user_id = ?`).all(req.user.id);
  res.json({ refills: rows });
});

/* POST /api/refill/toggle  { product_id, enabled, frequency? } */
router.post("/toggle", (req, res) => {
  const { product_id, enabled, frequency } = req.body || {};
  const ex = db.prepare("SELECT * FROM refill WHERE user_id=? AND product_id=?").get(req.user.id, product_id);
  if (ex) {
    db.prepare("UPDATE refill SET enabled=?, frequency=? WHERE user_id=? AND product_id=?")
      .run(enabled ? 1 : 0, frequency || ex.frequency, req.user.id, product_id);
  } else {
    db.prepare("INSERT INTO refill (user_id, product_id, enabled, frequency) VALUES (?,?,?,?)")
      .run(req.user.id, product_id, enabled ? 1 : 0, frequency || "Monthly");
  }
  res.json({ ok: true });
});

module.exports = router;
