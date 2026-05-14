const express = require("express");
const db = require("../db");
const { authRequired } = require("../middleware/auth");
const router = express.Router();
router.use(authRequired);

/* ---------- AI: Cart Builder ----------
   POST /api/ai/build  { prompt }
   Parses prompt → extracts budget + goal tags → greedy pack within budget. */
router.post("/build", (req, res) => {
  const prompt = (req.body?.prompt || "").toLowerCase().trim();
  if (!prompt) return res.status(400).json({ error: "Prompt required" });

  const bMatch = prompt.match(/(?:under|below|₹|rs|rupees?)\s*(\d{3,5})/i) || prompt.match(/(\d{3,5})/);
  const budget = bMatch ? +bMatch[1] : 2000;

  const goals = [];
  if (/weight loss|lose weight|slim/.test(prompt)) goals.push("weight loss");
  if (/muscle|protein|gain|gym|workout/.test(prompt)) goals.push("protein", "muscle gain");
  if (/heart|cardio/.test(prompt)) goals.push("heart");
  if (/diabet/.test(prompt)) goals.push("diabetic","diabetic-alt");
  if (/breakfast/.test(prompt)) goals.push("breakfast");
  if (/healthy/.test(prompt)) goals.push("healthy");
  if (/vegan/.test(prompt)) goals.push("vegan");
  if (/fiber/.test(prompt)) goals.push("fiber");

  const all = db.prepare("SELECT * FROM products").all();
  const scored = all.map(p => {
    const tags = (p.tags || "").split(",");
    let sc = p.health;
    goals.forEach(g => { if (tags.some(t => t.includes(g))) sc += 6; });
    if (tags.includes("regular")) sc -= 4;
    return { ...p, score: sc, tagsArr: tags };
  }).filter(x => x.score > 6).sort((a,b) => b.score - a.score);

  const picked = [];
  const catCount = {};
  let total = 0;
  for (const p of scored) {
    if (total + p.price > budget) continue;
    catCount[p.cat] = (catCount[p.cat] || 0);
    if (catCount[p.cat] >= 2) continue;
    picked.push({ id: p.id, name: p.name, price: p.price, img: p.img, health: p.health, cat: p.cat, unit: p.unit });
    catCount[p.cat]++;
    total += p.price;
    if (picked.length >= 10) break;
  }
  res.json({ budget, total, goals, items: picked });
});

/* ---------- AI: Monthly Planner ----------
   POST /api/ai/monthly  { budget, people }  → scaled essentials list */
router.post("/monthly", (req, res) => {
  const budget = +req.body?.budget || 3000;
  const people = Math.max(1, +req.body?.people || 2);

  const essentials = [
    { id:1,  qty:5,   dur:"30 days" },
    { id:3,  qty:5,   dur:"30 days" },
    { id:10, qty:1.5, dur:"30 days" },
    { id:13, qty:15,  dur:"30 days" },
    { id:6,  qty:3,   dur:"~24 days" },
    { id:21, qty:4,   dur:"weekly × 4" },
    { id:23, qty:2,   dur:"bi-weekly" },
    { id:24, qty:3,   dur:"weekly" },
    { id:17, qty:2,   dur:"weekly" },
    { id:18, qty:2,   dur:"bi-weekly" },
    { id:32, qty:1,   dur:"30 days" },
    { id:36, qty:1,   dur:"60 days" },
    { id:28, qty:0.5, dur:"30 days" },
    { id:5,  qty:1,   dur:"30 days" }
  ];

  const enriched = essentials.map(e => {
    const p = db.prepare("SELECT * FROM products WHERE id=?").get(e.id);
    return { ...e, qty: +(e.qty * people).toFixed(1), p };
  }).filter(x => x.p).sort((a,b) => b.p.health - a.p.health);

  const plan = []; let total = 0;
  for (const it of enriched) {
    let cost = it.p.price * it.qty;
    if (total + cost > budget) {
      const remain = budget - total;
      const q = remain / it.p.price;
      if (q < it.qty * 0.3) continue;
      it.qty = +q.toFixed(1);
      cost = it.p.price * it.qty;
    }
    plan.push({
      product_id: it.p.id, name: it.p.name, img: it.p.img, cat: it.p.cat,
      unit: it.p.unit, price: it.p.price, health: it.p.health,
      qty: it.qty, cost, duration: it.dur
    });
    total += cost;
  }
  res.json({ budget, people, total, surplus: Math.max(0, budget - total), plan });
});

/* ---------- AI: Meal Plan ----------
   GET /api/ai/meal?goal=Balanced — returns 7-day plan */
const MEAL_PLANS = {
  "Balanced": [
    { b:{name:"Oats with Berries",img:"🥣",cal:320}, l:{name:"Rice, Dal & Veggies",img:"🍛",cal:480}, d:{name:"Chapati with Paneer",img:"🫓",cal:450} },
    { b:{name:"Idli Sambar",img:"🥘",cal:350}, l:{name:"Chicken Curry + Rice",img:"🍗",cal:550}, d:{name:"Veg Soup + Bread",img:"🥣",cal:380} },
    { b:{name:"Poha with Peanuts",img:"🍲",cal:310}, l:{name:"Quinoa Salad Bowl",img:"🥗",cal:420}, d:{name:"Grilled Fish + Veggies",img:"🐟",cal:460} },
    { b:{name:"Yogurt + Fruit",img:"🥛",cal:280}, l:{name:"Mixed Veg Pulao",img:"🍚",cal:430}, d:{name:"Dal Khichdi",img:"🥣",cal:400} },
    { b:{name:"Boiled Eggs + Toast",img:"🍳",cal:340}, l:{name:"Chole with Rice",img:"🫘",cal:500}, d:{name:"Paneer Stir Fry",img:"🧀",cal:420} },
    { b:{name:"Smoothie Bowl",img:"🥤",cal:300}, l:{name:"Veg Biryani",img:"🍛",cal:520}, d:{name:"Tomato Soup + Salad",img:"🍅",cal:350} },
    { b:{name:"Upma + Tea",img:"🍵",cal:320}, l:{name:"Rajma + Rice",img:"🍚",cal:530}, d:{name:"Veg Wrap",img:"🌯",cal:380} }
  ],
  "Weight Loss": [
    { b:{name:"Green Smoothie",img:"🥤",cal:220}, l:{name:"Grilled Chicken Salad",img:"🥗",cal:380}, d:{name:"Veg Soup",img:"🍲",cal:250} },
    { b:{name:"Oats + Berries",img:"🥣",cal:260}, l:{name:"Quinoa Bowl",img:"🥙",cal:400}, d:{name:"Steamed Veggies",img:"🥦",cal:230} },
    { b:{name:"Egg White Omelette",img:"🍳",cal:200}, l:{name:"Lentil Soup",img:"🥣",cal:320}, d:{name:"Fish + Salad",img:"🐟",cal:340} },
    { b:{name:"Yogurt Parfait",img:"🥛",cal:240}, l:{name:"Chickpea Salad",img:"🫛",cal:360}, d:{name:"Tofu Stir Fry",img:"🥡",cal:290} },
    { b:{name:"Banana Smoothie",img:"🍌",cal:260}, l:{name:"Broccoli Soup",img:"🥦",cal:280}, d:{name:"Grilled Paneer",img:"🧀",cal:320} },
    { b:{name:"Avocado Toast",img:"🥑",cal:280}, l:{name:"Mixed Veg Salad",img:"🥗",cal:340}, d:{name:"Chicken Soup",img:"🍜",cal:300} },
    { b:{name:"Fruit Bowl",img:"🍎",cal:210}, l:{name:"Dal + Veggies",img:"🫘",cal:380}, d:{name:"Cucumber Salad",img:"🥒",cal:180} }
  ],
  "Muscle Gain": [
    { b:{name:"Protein Shake + Eggs",img:"🥤",cal:520}, l:{name:"Chicken + Brown Rice",img:"🍗",cal:680}, d:{name:"Paneer + Roti",img:"🧀",cal:580} },
    { b:{name:"Greek Yogurt Bowl",img:"🥣",cal:480}, l:{name:"Salmon + Quinoa",img:"🐟",cal:650}, d:{name:"Egg Curry + Rice",img:"🍛",cal:620} },
    { b:{name:"5-Egg Omelette",img:"🍳",cal:520}, l:{name:"Chicken Biryani",img:"🍚",cal:720}, d:{name:"Tofu + Veggies",img:"🥡",cal:560} },
    { b:{name:"Peanut Butter Toast",img:"🥜",cal:490}, l:{name:"Lamb + Rice",img:"🍖",cal:700}, d:{name:"Paneer Bhurji",img:"🧀",cal:570} },
    { b:{name:"Oats + Whey",img:"🥣",cal:510}, l:{name:"Chicken Wrap",img:"🌯",cal:640}, d:{name:"Chickpea Curry + Roti",img:"🫘",cal:590} },
    { b:{name:"Egg Sandwich",img:"🥪",cal:460}, l:{name:"Fish Curry + Rice",img:"🐟",cal:670}, d:{name:"Mutton Kheema",img:"🍖",cal:650} },
    { b:{name:"Banana Oats Bowl",img:"🍌",cal:500}, l:{name:"Chicken Salad",img:"🥗",cal:580}, d:{name:"Rajma + Rice",img:"🍚",cal:610} }
  ],
  "Heart Health": [
    { b:{name:"Oats + Walnuts",img:"🥣",cal:320}, l:{name:"Grilled Fish + Veggies",img:"🐟",cal:440}, d:{name:"Veg Soup",img:"🍲",cal:300} },
    { b:{name:"Avocado Toast",img:"🥑",cal:340}, l:{name:"Quinoa Salad",img:"🥗",cal:420}, d:{name:"Dal + Brown Rice",img:"🫘",cal:420} },
    { b:{name:"Berry Smoothie",img:"🫐",cal:280}, l:{name:"Chickpea Bowl",img:"🫛",cal:400}, d:{name:"Grilled Veggies",img:"🥦",cal:320} },
    { b:{name:"Fruit + Nuts",img:"🍎",cal:300}, l:{name:"Salmon + Salad",img:"🐟",cal:460}, d:{name:"Tomato Soup",img:"🍅",cal:280} },
    { b:{name:"Green Tea + Toast",img:"🍵",cal:260}, l:{name:"Lentil Soup + Roti",img:"🥣",cal:410}, d:{name:"Tofu Salad",img:"🥗",cal:340} },
    { b:{name:"Yogurt + Flaxseed",img:"🥛",cal:290}, l:{name:"Veg Khichdi",img:"🥣",cal:400}, d:{name:"Mushroom Soup",img:"🍄",cal:300} },
    { b:{name:"Walnut Porridge",img:"🥣",cal:310}, l:{name:"Veg Pulao",img:"🍚",cal:420}, d:{name:"Paneer Tikka",img:"🧀",cal:380} }
  ]
};

router.get("/meal", (req, res) => {
  const goal = req.query.goal || "Balanced";
  const plan = MEAL_PLANS[goal] || MEAL_PLANS["Balanced"];
  res.json({ goal, plan });
});

/* ---------- AI: Health Swap for a product ---------- */
const SWAP_MAP = { 2:1, 14:13, 33:31, 35:34, 29:27, 30:5, 26:23 };
router.get("/swap/:productId", (req, res) => {
  const altId = SWAP_MAP[+req.params.productId];
  if (!altId) return res.json({ alternative: null });
  const alt = db.prepare("SELECT * FROM products WHERE id=?").get(altId);
  res.json({ alternative: alt });
});

module.exports = router;
