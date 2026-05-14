const express = require("express");
const db = require("../db");
const { authRequired } = require("../middleware/auth");
const router = express.Router();
router.use(authRequired);

/* GET /api/cart */
router.get("/", (req, res) => {
  const rows = db.prepare(`
    SELECT c.product_id AS id, c.qty, p.name, p.cat, p.price, p.unit, p.img, p.health
    FROM cart c JOIN products p ON p.id = c.product_id
    WHERE c.user_id = ?`).all(req.user.id);
  const total = rows.reduce((s, r) => s + r.price * r.qty, 0);
  res.json({ items: rows, total });
});

/* POST /api/cart — add or increment  { product_id, qty? } */
router.post("/", (req, res) => {
  const { product_id, qty = 1 } = req.body || {};
  const p = db.prepare("SELECT id FROM products WHERE id=?").get(product_id);
  if (!p) return res.status(404).json({ error: "Product not found" });
  const existing = db.prepare("SELECT qty FROM cart WHERE user_id=? AND product_id=?").get(req.user.id, product_id);
  if (existing) {
    db.prepare("UPDATE cart SET qty = qty + ? WHERE user_id=? AND product_id=?")
      .run(qty, req.user.id, product_id);
  } else {
    db.prepare("INSERT INTO cart (user_id, product_id, qty) VALUES (?,?,?)")
      .run(req.user.id, product_id, qty);
  }
  res.json({ ok: true });
});

/* PATCH /api/cart/:productId  { qty } — set absolute qty or delete if <=0 */
router.patch("/:productId", (req, res) => {
  const { qty } = req.body || {};
  const pid = +req.params.productId;
  if (qty <= 0) {
    db.prepare("DELETE FROM cart WHERE user_id=? AND product_id=?").run(req.user.id, pid);
  } else {
    db.prepare("UPDATE cart SET qty=? WHERE user_id=? AND product_id=?").run(qty, req.user.id, pid);
  }
  res.json({ ok: true });
});

/* DELETE /api/cart/:productId */
router.delete("/:productId", (req, res) => {
  db.prepare("DELETE FROM cart WHERE user_id=? AND product_id=?").run(req.user.id, +req.params.productId);
  res.json({ ok: true });
});

/* POST /api/cart/swap  { from_id, to_id } */
router.post("/swap", (req, res) => {
  const { from_id, to_id } = req.body || {};
  const item = db.prepare("SELECT qty FROM cart WHERE user_id=? AND product_id=?").get(req.user.id, from_id);
  if (!item) return res.status(404).json({ error: "Item not in cart" });
  const fromP = db.prepare("SELECT price FROM products WHERE id=?").get(from_id);
  const toP   = db.prepare("SELECT price FROM products WHERE id=?").get(to_id);
  if (!toP) return res.status(404).json({ error: "Target product not found" });
  const saving = Math.max(0, (fromP.price - toP.price) * item.qty);

  db.exec("BEGIN");
  try {
    db.prepare("DELETE FROM cart WHERE user_id=? AND product_id=?").run(req.user.id, from_id);
    const existing = db.prepare("SELECT qty FROM cart WHERE user_id=? AND product_id=?").get(req.user.id, to_id);
    if (existing) db.prepare("UPDATE cart SET qty = qty + ? WHERE user_id=? AND product_id=?").run(item.qty, req.user.id, to_id);
    else db.prepare("INSERT INTO cart (user_id, product_id, qty) VALUES (?,?,?)").run(req.user.id, to_id, item.qty);
    db.exec("COMMIT");
  } catch (e) { db.exec("ROLLBACK"); throw e; }
  res.json({ ok: true, saving });
});

/* DELETE /api/cart — clear */
router.delete("/", (req, res) => {
  db.prepare("DELETE FROM cart WHERE user_id=?").run(req.user.id);
  res.json({ ok: true });
});

module.exports = router;
