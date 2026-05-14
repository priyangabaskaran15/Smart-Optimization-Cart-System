const express = require("express");
const multer  = require("multer");
const path    = require("path");
const fs      = require("fs");
const db      = require("../db");
const { authRequired } = require("../middleware/auth");
const router  = express.Router();

const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({ dest: uploadDir, limits: { fileSize: 5 * 1024 * 1024 } });

router.use(authRequired);

/* POST /api/scanner/upload — mock OCR that returns plausible parsed items */
router.post("/upload", upload.single("receipt"), (req, res) => {
  // Mock OCR — deterministic item list + tiny randomization
  const mockItems = [
    { name: "Brown Rice 5kg", price: 450 },
    { name: "Toned Milk 2L",  price: 108 },
    { name: "Eggs 1 dozen",   price: 84  },
    { name: "Spinach",        price: 30  },
    { name: "Tomato 1kg",     price: 35  },
    { name: "Oats 500g",      price: 180 }
  ];
  const total = mockItems.reduce((s,i) => s + i.price, 0);
  const confidence = 0.93 + Math.random() * 0.05;

  const info = db.prepare(`
    INSERT INTO receipts (user_id, total, items_json, confidence) VALUES (?,?,?,?)`)
    .run(req.user.id, total, JSON.stringify(mockItems), confidence);

  // Clean up uploaded file (we only mock-scan)
  if (req.file) fs.unlink(req.file.path, () => {});

  res.json({
    ok: true,
    receipt_id: Number(info.lastInsertRowid),
    items: mockItems,
    total,
    confidence: +(confidence * 100).toFixed(1)
  });
});

/* GET /api/scanner — history */
router.get("/", (req, res) => {
  const rows = db.prepare("SELECT id, total, items_json, confidence, created_at FROM receipts WHERE user_id=? ORDER BY created_at DESC")
                 .all(req.user.id);
  rows.forEach(r => r.items = JSON.parse(r.items_json));
  res.json({ receipts: rows });
});

module.exports = router;
