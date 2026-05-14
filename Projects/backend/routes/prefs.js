const express = require("express");
const db = require("../db");
const { authRequired } = require("../middleware/auth");
const router = express.Router();
router.use(authRequired);

/* GET /api/prefs */
router.get("/", (req, res) => {
  const row = db.prepare("SELECT lifestyle, goal, conditions, budget, onboarded FROM preferences WHERE user_id=?")
                .get(req.user.id) || {};
  res.json({
    lifestyle:  row.lifestyle  || "",
    goal:       row.goal       || "",
    conditions: row.conditions ? row.conditions.split(",").filter(Boolean) : [],
    budget:     row.budget     || 3000,
    onboarded:  !!row.onboarded
  });
});

/* PUT /api/prefs */
router.put("/", (req, res) => {
  const { lifestyle, goal, conditions, budget, onboarded } = req.body || {};
  const condStr = Array.isArray(conditions) ? conditions.join(",") : (conditions || "");
  const exists = db.prepare("SELECT user_id FROM preferences WHERE user_id=?").get(req.user.id);
  if (exists) {
    db.prepare(`UPDATE preferences
                SET lifestyle=?, goal=?, conditions=?, budget=?, onboarded=?
                WHERE user_id=?`)
      .run(lifestyle || "", goal || "", condStr, budget || 3000, onboarded ? 1 : 0, req.user.id);
  } else {
    db.prepare(`INSERT INTO preferences (user_id, lifestyle, goal, conditions, budget, onboarded)
                VALUES (?,?,?,?,?,?)`)
      .run(req.user.id, lifestyle || "", goal || "", condStr, budget || 3000, onboarded ? 1 : 0);
  }
  res.json({ ok: true });
});

module.exports = router;
