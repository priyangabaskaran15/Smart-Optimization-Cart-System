/* =========================================================
   NutriAI Backend Server
   Express + SQLite + JWT
   Run: npm install && npm start
   ========================================================= */
const express = require("express");
const cors    = require("cors");
const path    = require("path");
require("./db"); // initialize + seed

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// Simple request logger
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()}  ${req.method}  ${req.url}`);
  next();
});

// Routes
app.use("/api/auth",     require("./routes/auth"));
app.use("/api/products", require("./routes/products"));
app.use("/api/cart",     require("./routes/cart"));
app.use("/api/orders",   require("./routes/orders"));
app.use("/api/prefs",    require("./routes/prefs"));
app.use("/api/refill",   require("./routes/refill"));
app.use("/api/scanner",  require("./routes/scanner"));
app.use("/api/insights", require("./routes/insights"));
app.use("/api/ai",       require("./routes/ai"));

// Health check
app.get("/api/health", (_req, res) => res.json({ ok: true, service: "NutriAI", time: new Date().toISOString() }));

// Static hosting of the frontend (grocery-v2)
const FRONT = path.join(__dirname, "..", "grocery-v2");
app.use(express.static(FRONT));
app.get("/", (_req, res) => res.sendFile(path.join(FRONT, "index.html")));

// Error handler
app.use((err, _req, res, _next) => {
  console.error("❌", err);
  res.status(500).json({ error: err.message || "Server error" });
});

app.listen(PORT, () => {
  console.log(`\n🥗 NutriAI backend running on http://localhost:${PORT}`);
  console.log(`📦 Frontend served at http://localhost:${PORT}/`);
  console.log(`🔐 Demo login: admin / admin123\n`);
});
