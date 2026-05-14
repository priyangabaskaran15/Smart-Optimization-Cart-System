const express = require("express");
const db = require("../db");
const { authRequired } = require("../middleware/auth");
const router = express.Router();
router.use(authRequired);

/* POST /api/orders/checkout — converts cart to order */
router.post("/checkout", (req, res) => {
  const items = db.prepare(`
    SELECT c.product_id, c.qty, p.name, p.price, p.health, p.img
    FROM cart c JOIN products p ON p.id = c.product_id
    WHERE c.user_id = ?`).all(req.user.id);

  if (!items.length) return res.status(400).json({ error: "Cart is empty" });

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const totalQty = items.reduce((s, i) => s + i.qty, 0);
  const healthScore = Math.round(
    (items.reduce((s, i) => s + i.health * i.qty, 0) / totalQty) * 10
  );

  const info = db.prepare(`
    INSERT INTO orders (user_id, total, health_score, saved, items_json)
    VALUES (?,?,?,?,?)`).run(req.user.id, total, healthScore, req.body?.saved || 0, JSON.stringify(items));

  db.prepare("DELETE FROM cart WHERE user_id=?").run(req.user.id);

  res.json({
    ok: true,
    order: { id: Number(info.lastInsertRowid), total, healthScore, itemCount: totalQty }
  });
});

/* GET /api/orders — user's order history */
router.get("/", (req, res) => {
  const rows = db.prepare("SELECT id, total, health_score, saved, items_json, created_at FROM orders WHERE user_id=? ORDER BY created_at DESC")
                 .all(req.user.id);
  rows.forEach(r => r.items = JSON.parse(r.items_json));
  res.json({ orders: rows });
});

module.exports = router;
