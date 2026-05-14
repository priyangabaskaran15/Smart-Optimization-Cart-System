const express = require("express");
const db = require("../db");
const router = express.Router();

/* GET /api/products — list, optional filter by category / search q */
router.get("/", (req, res) => {
  const { cat, q } = req.query;
  let rows;
  if (q && cat && cat !== "all") {
    rows = db.prepare("SELECT * FROM products WHERE cat=? AND (lower(name) LIKE ? OR lower(tags) LIKE ?)")
             .all(cat, `%${q.toLowerCase()}%`, `%${q.toLowerCase()}%`);
  } else if (cat && cat !== "all") {
    rows = db.prepare("SELECT * FROM products WHERE cat=?").all(cat);
  } else if (q) {
    rows = db.prepare("SELECT * FROM products WHERE lower(name) LIKE ? OR lower(tags) LIKE ?")
             .all(`%${q.toLowerCase()}%`, `%${q.toLowerCase()}%`);
  } else {
    rows = db.prepare("SELECT * FROM products").all();
  }
  rows.forEach(r => r.tags = (r.tags || "").split(",").filter(Boolean));
  res.json({ products: rows });
});

/* GET /api/products/:id */
router.get("/:id", (req, res) => {
  const p = db.prepare("SELECT * FROM products WHERE id=?").get(req.params.id);
  if (!p) return res.status(404).json({ error: "Not found" });
  p.tags = (p.tags || "").split(",").filter(Boolean);
  res.json({ product: p });
});

module.exports = router;
