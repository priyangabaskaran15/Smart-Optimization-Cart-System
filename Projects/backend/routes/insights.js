const express = require("express");
const db = require("../db");
const { authRequired } = require("../middleware/auth");
const router = express.Router();
router.use(authRequired);

/* GET /api/insights — aggregated stats for the user */
router.get("/", (req, res) => {
  const uid = req.user.id;

  const agg = db.prepare(`
    SELECT COUNT(*) AS orders,
           COALESCE(SUM(total), 0)  AS spent,
           COALESCE(SUM(saved), 0)  AS saved,
           COALESCE(AVG(health_score), 0) AS avgHealth
    FROM orders WHERE user_id=?`).get(uid);

  // Weekly (last 7 days) — bucket by day-of-week
  const weekly = [0,0,0,0,0,0,0];
  const last7 = db.prepare(`
    SELECT total, strftime('%w', created_at) AS dow
    FROM orders WHERE user_id=? AND created_at >= datetime('now','-7 days')`).all(uid);
  last7.forEach(r => { weekly[+r.dow] += r.total; });

  // Category distribution (from all order items)
  const orders = db.prepare("SELECT items_json FROM orders WHERE user_id=?").all(uid);
  const byCat = {};
  orders.forEach(o => {
    try {
      JSON.parse(o.items_json).forEach(i => {
        const p = db.prepare("SELECT cat, health FROM products WHERE id=?").get(i.product_id);
        if (p) byCat[p.cat] = (byCat[p.cat] || 0) + (p.health * i.qty);
      });
    } catch(_) {}
  });

  res.json({
    orders: agg.orders,
    spent: agg.spent,
    saved: agg.saved,
    avgHealth: Math.round(agg.avgHealth || 0),
    weekly,
    byCategory: byCat
  });
});

module.exports = router;
