/* =========================================================
   NutriAI — Smart Grocery Assistant
   Full client app: auth, onboarding, shop, AI builder,
   meal planner, insights, monthly planner, auto refill,
   receipt scanner, profile
   ========================================================= */

/* =========================================================
   DATA
   ========================================================= */
const USERS_KEY = "nutriai_users";
const defaultUsers = [{ username: "admin", password: "admin123", name: "Admin User", email: "admin@nutriai.app" }];
if (!localStorage.getItem(USERS_KEY)) localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));

const PRODUCTS = [
  // Grain
  { id: 1, name: "Brown Rice", cat: "Grain", price: 90, unit: "kg", img: "🍚", health: 9, tags: ["healthy", "fiber", "weight loss", "diabetic"] },
  { id: 2, name: "White Rice", cat: "Grain", price: 60, unit: "kg", img: "🍚", health: 5, tags: ["regular"] },
  { id: 3, name: "Multigrain Atta", cat: "Grain", price: 85, unit: "kg", img: "🌾", health: 9, tags: ["healthy", "fiber", "heart"] },
  { id: 4, name: "Quinoa", cat: "Grain", price: 280, unit: "500g", img: "🌾", health: 10, tags: ["healthy", "protein", "weight loss"] },
  { id: 5, name: "Oats", cat: "Grain", price: 180, unit: "500g", img: "🥣", health: 10, tags: ["healthy", "heart", "weight loss", "fiber", "breakfast"] },
  // Protein
  { id: 6, name: "Eggs", cat: "Protein", price: 84, unit: "dozen", img: "🥚", health: 9, tags: ["protein", "muscle gain", "breakfast"] },
  { id: 7, name: "Chicken Breast", cat: "Protein", price: 280, unit: "kg", img: "🍗", health: 9, tags: ["protein", "muscle gain", "non-veg"] },
  { id: 8, name: "Paneer", cat: "Protein", price: 90, unit: "250g", img: "🧀", health: 8, tags: ["protein", "veg", "muscle gain"] },
  { id: 9, name: "Tofu", cat: "Protein", price: 120, unit: "250g", img: "🧈", health: 9, tags: ["protein", "vegan", "muscle gain"] },
  { id: 10, name: "Toor Dal", cat: "Protein", price: 140, unit: "kg", img: "🫘", health: 9, tags: ["protein", "veg", "fiber"] },
  { id: 11, name: "Chickpeas", cat: "Protein", price: 110, unit: "kg", img: "🫛", health: 9, tags: ["protein", "veg", "fiber", "weight loss"] },
  { id: 12, name: "Greek Yogurt", cat: "Dairy", price: 95, unit: "500g", img: "🥣", health: 9, tags: ["protein", "muscle gain", "breakfast"] },
  // Dairy
  { id: 13, name: "Toned Milk", cat: "Dairy", price: 54, unit: "L", img: "🥛", health: 8, tags: ["healthy", "calcium"] },
  { id: 14, name: "Full Cream Milk", cat: "Dairy", price: 60, unit: "L", img: "🥛", health: 6, tags: ["regular"] },
  { id: 15, name: "Almond Milk", cat: "Dairy", price: 180, unit: "L", img: "🥛", health: 9, tags: ["vegan", "lactose-free", "healthy"] },
  // Fruit
  { id: 16, name: "Apple", cat: "Fruit", price: 180, unit: "kg", img: "🍎", health: 10, tags: ["healthy", "heart", "fiber"] },
  { id: 17, name: "Banana", cat: "Fruit", price: 50, unit: "dozen", img: "🍌", health: 9, tags: ["healthy", "energy", "breakfast"] },
  { id: 18, name: "Orange", cat: "Fruit", price: 80, unit: "kg", img: "🍊", health: 9, tags: ["healthy", "vitamin c"] },
  { id: 19, name: "Avocado", cat: "Fruit", price: 180, unit: "pc", img: "🥑", health: 10, tags: ["healthy", "heart", "weight loss", "fat"] },
  { id: 20, name: "Berries Mix", cat: "Fruit", price: 220, unit: "200g", img: "🫐", health: 10, tags: ["healthy", "antioxidant", "heart"] },
  // Veg
  { id: 21, name: "Spinach", cat: "Veg", price: 30, unit: "bunch", img: "🥬", health: 10, tags: ["healthy", "iron", "weight loss"] },
  { id: 22, name: "Broccoli", cat: "Veg", price: 80, unit: "kg", img: "🥦", health: 10, tags: ["healthy", "weight loss", "fiber"] },
  { id: 23, name: "Carrot", cat: "Veg", price: 40, unit: "kg", img: "🥕", health: 10, tags: ["healthy", "eye", "fiber"] },
  { id: 24, name: "Tomato", cat: "Veg", price: 35, unit: "kg", img: "🍅", health: 9, tags: ["healthy"] },
  { id: 25, name: "Bell Pepper", cat: "Veg", price: 120, unit: "kg", img: "🫑", health: 9, tags: ["healthy", "vitamin c"] },
  { id: 26, name: "Potato", cat: "Veg", price: 30, unit: "kg", img: "🥔", health: 6, tags: ["regular"] },
  // Snack
  { id: 27, name: "Mixed Nuts", cat: "Snack", price: 250, unit: "250g", img: "🥜", health: 10, tags: ["healthy", "protein", "heart", "muscle gain"] },
  { id: 28, name: "Dark Chocolate", cat: "Snack", price: 150, unit: "100g", img: "🍫", health: 7, tags: ["healthy", "antioxidant"] },
  { id: 29, name: "Fried Chips", cat: "Snack", price: 50, unit: "pack", img: "🍟", health: 2, tags: ["regular"] },
  { id: 30, name: "Biscuits", cat: "Snack", price: 40, unit: "pack", img: "🍪", health: 4, tags: ["regular"] },
  // Oil
  { id: 31, name: "Olive Oil", cat: "Oil", price: 450, unit: "L", img: "🫒", health: 10, tags: ["healthy", "heart"] },
  { id: 32, name: "Mustard Oil", cat: "Oil", price: 160, unit: "L", img: "🛢️", health: 8, tags: ["healthy"] },
  { id: 33, name: "Refined Oil", cat: "Oil", price: 140, unit: "L", img: "🛢️", health: 4, tags: ["regular"] },
  // Sweet
  { id: 34, name: "Honey", cat: "Snack", price: 220, unit: "500g", img: "🍯", health: 9, tags: ["healthy", "natural", "diabetic-alt"] },
  { id: 35, name: "White Sugar", cat: "Snack", price: 45, unit: "kg", img: "🍬", health: 2, tags: ["regular"] },
  { id: 36, name: "Jaggery", cat: "Snack", price: 70, unit: "kg", img: "🟫", health: 8, tags: ["healthy", "natural"] }
];

const HEALTH_SWAP = {
  2: 1, 14: 13, 33: 31, 35: 34, 29: 27, 30: 5, 26: 23
};

const MEAL_PLANS = {
  "Balanced": [
    { b: { name: "Oats with Berries", img: "🥣", cal: 320 }, l: { name: "Rice, Dal & Veggies", img: "🍛", cal: 480 }, d: { name: "Chapati with Paneer", img: "🫓", cal: 450 } },
    { b: { name: "Idli Sambar", img: "🥘", cal: 350 }, l: { name: "Chicken Curry + Rice", img: "🍗", cal: 550 }, d: { name: "Veg Soup + Bread", img: "🥣", cal: 380 } },
    { b: { name: "Poha with Peanuts", img: "🍲", cal: 310 }, l: { name: "Quinoa Salad Bowl", img: "🥗", cal: 420 }, d: { name: "Grilled Fish + Veggies", img: "🐟", cal: 460 } },
    { b: { name: "Yogurt + Fruit", img: "🥛", cal: 280 }, l: { name: "Mixed Veg Pulao", img: "🍚", cal: 430 }, d: { name: "Dal Khichdi", img: "🥣", cal: 400 } },
    { b: { name: "Boiled Eggs + Toast", img: "🍳", cal: 340 }, l: { name: "Chole with Rice", img: "🫘", cal: 500 }, d: { name: "Paneer Stir Fry", img: "🧀", cal: 420 } },
    { b: { name: "Smoothie Bowl", img: "🥤", cal: 300 }, l: { name: "Veg Biryani", img: "🍛", cal: 520 }, d: { name: "Tomato Soup + Salad", img: "🍅", cal: 350 } },
    { b: { name: "Upma + Tea", img: "🍵", cal: 320 }, l: { name: "Rajma + Rice", img: "🍚", cal: 530 }, d: { name: "Veg Wrap", img: "🌯", cal: 380 } }
  ],
  "Weight Loss": [
    { b: { name: "Green Smoothie", img: "🥤", cal: 220 }, l: { name: "Grilled Chicken Salad", img: "🥗", cal: 380 }, d: { name: "Veg Soup", img: "🍲", cal: 250 } },
    { b: { name: "Oats + Berries", img: "🥣", cal: 260 }, l: { name: "Quinoa Bowl", img: "🥙", cal: 400 }, d: { name: "Steamed Veggies", img: "🥦", cal: 230 } },
    { b: { name: "Egg White Omelette", img: "🍳", cal: 200 }, l: { name: "Lentil Soup", img: "🥣", cal: 320 }, d: { name: "Fish + Salad", img: "🐟", cal: 340 } },
    { b: { name: "Yogurt Parfait", img: "🥛", cal: 240 }, l: { name: "Chickpea Salad", img: "🫛", cal: 360 }, d: { name: "Tofu Stir Fry", img: "🥡", cal: 290 } },
    { b: { name: "Banana Smoothie", img: "🍌", cal: 260 }, l: { name: "Broccoli Soup", img: "🥦", cal: 280 }, d: { name: "Grilled Paneer", img: "🧀", cal: 320 } },
    { b: { name: "Avocado Toast", img: "🥑", cal: 280 }, l: { name: "Mixed Veg Salad", img: "🥗", cal: 340 }, d: { name: "Chicken Soup", img: "🍜", cal: 300 } },
    { b: { name: "Fruit Bowl", img: "🍎", cal: 210 }, l: { name: "Dal + Veggies", img: "🫘", cal: 380 }, d: { name: "Cucumber Salad", img: "🥒", cal: 180 } }
  ],
  "Muscle Gain": [
    { b: { name: "Protein Shake + Eggs", img: "🥤", cal: 520 }, l: { name: "Chicken + Brown Rice", img: "🍗", cal: 680 }, d: { name: "Paneer + Roti", img: "🧀", cal: 580 } },
    { b: { name: "Greek Yogurt Bowl", img: "🥣", cal: 480 }, l: { name: "Salmon + Quinoa", img: "🐟", cal: 650 }, d: { name: "Egg Curry + Rice", img: "🍛", cal: 620 } },
    { b: { name: "5-Egg Omelette", img: "🍳", cal: 520 }, l: { name: "Chicken Biryani", img: "🍚", cal: 720 }, d: { name: "Tofu + Veggies", img: "🥡", cal: 560 } },
    { b: { name: "Peanut Butter Toast", img: "🥜", cal: 490 }, l: { name: "Lamb + Rice", img: "🍖", cal: 700 }, d: { name: "Paneer Bhurji", img: "🧀", cal: 570 } },
    { b: { name: "Oats + Whey", img: "🥣", cal: 510 }, l: { name: "Chicken Wrap", img: "🌯", cal: 640 }, d: { name: "Chickpea Curry + Roti", img: "🫘", cal: 590 } },
    { b: { name: "Egg Sandwich", img: "🥪", cal: 460 }, l: { name: "Fish Curry + Rice", img: "🐟", cal: 670 }, d: { name: "Mutton Kheema", img: "🍖", cal: 650 } },
    { b: { name: "Banana Oats Bowl", img: "🍌", cal: 500 }, l: { name: "Chicken Salad", img: "🥗", cal: 580 }, d: { name: "Rajma + Rice", img: "🍚", cal: 610 } }
  ],
  "Heart Health": [
    { b: { name: "Oats + Walnuts", img: "🥣", cal: 320 }, l: { name: "Grilled Fish + Veggies", img: "🐟", cal: 440 }, d: { name: "Veg Soup", img: "🍲", cal: 300 } },
    { b: { name: "Avocado Toast", img: "🥑", cal: 340 }, l: { name: "Quinoa Salad", img: "🥗", cal: 420 }, d: { name: "Dal + Brown Rice", img: "🫘", cal: 420 } },
    { b: { name: "Berry Smoothie", img: "🫐", cal: 280 }, l: { name: "Chickpea Bowl", img: "🫛", cal: 400 }, d: { name: "Grilled Veggies", img: "🥦", cal: 320 } },
    { b: { name: "Fruit + Nuts", img: "🍎", cal: 300 }, l: { name: "Salmon + Salad", img: "🐟", cal: 460 }, d: { name: "Tomato Soup", img: "🍅", cal: 280 } },
    { b: { name: "Green Tea + Toast", img: "🍵", cal: 260 }, l: { name: "Lentil Soup + Roti", img: "🥣", cal: 410 }, d: { name: "Tofu Salad", img: "🥗", cal: 340 } },
    { b: { name: "Yogurt + Flaxseed", img: "🥛", cal: 290 }, l: { name: "Veg Khichdi", img: "🥣", cal: 400 }, d: { name: "Mushroom Soup", img: "🍄", cal: 300 } },
    { b: { name: "Walnut Porridge", img: "🥣", cal: 310 }, l: { name: "Veg Pulao", img: "🍚", cal: 420 }, d: { name: "Paneer Tikka", img: "🧀", cal: 380 } }
  ]
};

const AI_TIPS = [
  "Add whole grains to your cart for 40% better fiber intake.",
  "Swap sugar for jaggery to reduce glycemic impact.",
  "Include 3 colors of vegetables daily for balanced nutrition.",
  "Drink 8 glasses of water — it boosts metabolism by 30%.",
  "Nuts before meals reduce overeating by up to 20%.",
  "Dark leafy greens pack more iron than red meat per calorie."
];

/* =========================================================
   STATE
   ========================================================= */
let state = {
  user: null,
  cart: [],
  prefs: { lifestyle: "", goal: "", conditions: [], budget: 3000 },
  refill: {},
  stats: { spent: 0, saved: 0, orders: 0, weekly: [0, 0, 0, 0, 0, 0, 0] },
  onboarded: false,
  onboardStep: 1,
  onboardTemp: { lifestyle: "", goal: "", conditions: [], budget: 3000 }
};

function loadState() {
  const saved = JSON.parse(localStorage.getItem("nutriai_state") || "{}");
  state = { ...state, ...saved };
  if (!state.prefs) state.prefs = { lifestyle: "", goal: "", conditions: [], budget: 3000 };
  if (!state.stats) state.stats = { spent: 0, saved: 0, orders: 0, weekly: [0, 0, 0, 0, 0, 0, 0] };
  if (!state.refill) state.refill = {};
  if (!Array.isArray(state.cart)) state.cart = [];
}
function saveState() { localStorage.setItem("nutriai_state", JSON.stringify(state)); }

/* =========================================================
   HELPERS
   ========================================================= */
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const byId = (id) => PRODUCTS.find(p => p.id === id);

function toast(msg, ms = 2800) {
  const t = $("#toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(t._to);
  t._to = setTimeout(() => t.classList.remove("show"), ms);
}

/* =========================================================
   SCREEN NAVIGATION
   ========================================================= */
function showScreen(id) {
  $$(".screen").forEach(s => s.classList.remove("active"));
  $("#" + id)?.classList.add("active");
}

function navigate(page) {
  $$("#app .app-screen").forEach(s => s.classList.remove("active"));
  const el = document.getElementById(page);
  if (el) el.classList.add("active");

  $$(".bottom-nav button").forEach(b => b.classList.remove("active"));
  const navMap = { home: "home", cart: "cart", "ai-builder": "ai-builder", insights: "insights", profile: "profile" };
  const btnTarget = navMap[page] || page;
  const btn = document.querySelector(`.bottom-nav button[data-nav="${btnTarget}"]`);
  if (btn) btn.classList.add("active");

  window.scrollTo({ top: 0, behavior: "smooth" });

  if (page === "home") renderHome();
  if (page === "cart") renderShop();
  if (page === "meal") renderMealPlan();
  if (page === "insights") renderInsights();
  if (page === "monthly") renderMonthly();
  if (page === "refill") renderRefill();
  if (page === "profile") renderProfile();
}

document.addEventListener("click", (e) => {
  const n = e.target.closest("[data-nav]");
  if (n) { e.preventDefault(); navigate(n.dataset.nav); }
  const g = e.target.closest("[data-go]");
  if (g) { e.preventDefault(); navigate(g.dataset.go); }
});

/* =========================================================
   SPLASH → AUTH
   ========================================================= */
setTimeout(() => {
  if (state.user && state.onboarded) enterApp();
  else if (state.user && !state.onboarded) { showScreen("onboarding"); renderOnboard(); }
  else showScreen("auth");
}, 2500);

/* =========================================================
   AUTH
   ========================================================= */
$$(".auth-tabs .tab").forEach(t => t.addEventListener("click", () => {
  $$(".auth-tabs .tab").forEach(x => x.classList.remove("active"));
  t.classList.add("active");
  const tab = t.dataset.tab;
  $$(".auth-form").forEach(f => f.classList.remove("active"));
  $("#" + tab + "-form").classList.add("active");
  $("#auth-error").classList.add("hidden");
}));

$$(".pw-toggle").forEach(btn => btn.addEventListener("click", () => {
  const inp = document.getElementById(btn.dataset.target);
  if (!inp) return;
  inp.type = inp.type === "password" ? "text" : "password";
  btn.textContent = inp.type === "password" ? "👁️" : "🙈";
}));

$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const u = $("#login-user").value.trim();
  const p = $("#login-pass").value;
  const err = $("#auth-error");

  // Try backend API first
  try {
    const r = await API.login(u, p);
    API.token = r.token;
    state.user = r.user;
    // Pull prefs from server
    try {
      const prefs = await API.getPrefs();
      state.prefs = { lifestyle: prefs.lifestyle, goal: prefs.goal, conditions: prefs.conditions, budget: prefs.budget };
      state.onboarded = prefs.onboarded;
    } catch (_) { }
    if ($("#remember").checked) localStorage.setItem("nutriai_remember", "1");
    saveState();
    toast("✅ Logged in via backend");
    if (state.onboarded) enterApp();
    else { showScreen("onboarding"); renderOnboard(); }
    return;
  } catch (apiErr) {
    console.warn("Backend login failed, falling back to localStorage:", apiErr.message);
  }

  // Fallback: localStorage auth
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  const match = users.find(x => (x.username === u || x.email === u) && x.password === p);
  if (!match) {
    err.textContent = "❌ Invalid credentials. Try admin / admin123";
    err.classList.remove("hidden");
    return;
  }
  state.user = { username: match.username, name: match.name, email: match.email };
  if ($("#remember").checked) localStorage.setItem("nutriai_remember", "1");
  saveState();
  if (state.onboarded) enterApp();
  else { showScreen("onboarding"); renderOnboard(); }
});

$("#signup-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = $("#su-name").value.trim();
  const email = $("#su-email").value.trim();
  const pass = $("#su-pass").value;

  // Try backend
  try {
    const r = await API.signup(name, email, pass);
    API.token = r.token;
    state.user = r.user;
    state.onboarded = false;
    saveState();
    toast("✅ Account created in database!");
    showScreen("onboarding"); renderOnboard();
    return;
  } catch (apiErr) {
    console.warn("Backend signup failed, using localStorage:", apiErr.message);
  }

  // Fallback
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  if (users.find(x => x.email === email)) { toast("⚠️ Email already registered"); return; }
  users.push({ username: email, password: pass, name, email });
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  state.user = { username: email, name, email };
  state.onboarded = false;
  saveState();
  toast("✅ Account created (local)!");
  showScreen("onboarding"); renderOnboard();
});

$("#google-btn").addEventListener("click", () => {
  state.user = { username: "google_user", name: "Google Guest", email: "guest@google.com" };
  saveState();
  toast("🔐 Google Sign-in simulated");
  if (state.onboarded) enterApp();
  else { showScreen("onboarding"); renderOnboard(); }
});

/* =========================================================
   ONBOARDING
   ========================================================= */
function renderOnboard() {
  const step = state.onboardStep || 1;
  $$(".onboard-step").forEach(s => s.classList.remove("active"));
  $$(`.onboard-step[data-step="${step}"]`)[0]?.classList.add("active");
  $$(".progress-dots .dot").forEach((d, i) => d.classList.toggle("active", i < step));
  $("#ob-back").style.visibility = step === 1 ? "hidden" : "visible";
  $("#ob-next").textContent = step === 4 ? "Finish ✓" : "Next →";
}

document.addEventListener("click", (e) => {
  const opt = e.target.closest(".option-grid .opt");
  if (!opt) return;
  const step = state.onboardStep;
  const val = opt.dataset.val;
  const grid = opt.parentElement;

  if (grid.classList.contains("multi")) {
    opt.classList.toggle("selected");
    const sel = [...grid.querySelectorAll(".opt.selected")].map(o => o.dataset.val);
    state.onboardTemp.conditions = sel;
  } else {
    grid.querySelectorAll(".opt").forEach(o => o.classList.remove("selected"));
    opt.classList.add("selected");
    if (step === 1) state.onboardTemp.lifestyle = val;
    if (step === 2) state.onboardTemp.goal = val;
  }
});

$("#ob-budget-range").addEventListener("input", (e) => {
  $("#ob-budget").textContent = e.target.value;
  state.onboardTemp.budget = +e.target.value;
});

$("#ob-next").addEventListener("click", async () => {
  const step = state.onboardStep;
  if (step < 4) {
    state.onboardStep = step + 1;
    renderOnboard();
  } else {
    state.prefs = { ...state.onboardTemp };
    state.onboarded = true;
    state.onboardStep = 1;
    saveState();
    // Persist to backend if logged in
    if (API.token) {
      try { await API.setPrefs({ ...state.prefs, onboarded: true }); } catch (_) { }
    }
    toast("✨ Welcome to NutriAI!");
    enterApp();
  }
});
$("#ob-back").addEventListener("click", () => {
  if (state.onboardStep > 1) { state.onboardStep--; renderOnboard(); }
});

/* =========================================================
   ENTER APP
   ========================================================= */
function enterApp() {
  $("#app").classList.remove("hidden");
  showScreen(""); // hide all splash/auth/onboarding
  $$(".screen").forEach(s => { if (!s.classList.contains("app-screen")) s.classList.remove("active"); });
  navigate("home");
}

/* =========================================================
   HOME
   ========================================================= */
function renderHome() {
  const h = new Date().getHours();
  const greet = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  $("#greet-time").textContent = greet;
  $("#greet-name").textContent = `Hello, ${state.user?.name || "Friend"}!`;
  $("#home-avatar").textContent = (state.user?.name || "U").charAt(0).toUpperCase();

  const spent = state.stats.spent;
  const budget = state.prefs.budget || 3000;
  const pct = Math.min(100, (spent / budget) * 100);
  $("#budget-current").textContent = `${inr(spent)} / ${inr(budget)}`;
  $("#budget-pct").textContent = `${pct.toFixed(0)}%`;
  $("#budget-progress").style.width = pct + "%";
  $(".circle-pct").style.background = `conic-gradient(var(--teal-glow) ${pct}%, var(--glass) ${pct}%)`;
  $("#budget-note").textContent = pct < 60 ? "You're well within budget — great job! 🎯"
    : pct < 90 ? "Approaching your monthly limit." : "⚠️ Budget almost exhausted!";

  // Popular items
  const popular = PRODUCTS.filter(p => p.health >= 9).sort(() => Math.random() - 0.5).slice(0, 8);
  $("#popular-carousel").innerHTML = popular.map(p => `
    <div class="pop-card" onclick="addToCart(${p.id})">
      <div class="emoji">${p.img}</div>
      <h5>${p.name}</h5>
      <p class="p">${inr(p.price)}</p>
    </div>`).join("");

  $("#ai-tip-text").textContent = AI_TIPS[Math.floor(Math.random() * AI_TIPS.length)];
  updateCartBadge();
}

/* =========================================================
   SHOP / CART
   ========================================================= */
let shopFilter = { q: "", cat: "all", view: "shop" };

function renderShop() {
  $$(".vt").forEach(v => v.classList.toggle("active", v.dataset.view === shopFilter.view));
  if (shopFilter.view === "shop") {
    $("#shop-grid").classList.remove("hidden");
    $("#basket-view").classList.add("hidden");
    renderProducts();
  } else {
    $("#shop-grid").classList.add("hidden");
    $("#basket-view").classList.remove("hidden");
    renderBasket();
  }
  updateCartBadge();
}

function renderProducts() {
  const q = shopFilter.q.toLowerCase();
  const cat = shopFilter.cat;
  const list = PRODUCTS.filter(p => {
    if (q && !p.name.toLowerCase().includes(q) && !p.tags.some(t => t.includes(q))) return false;
    if (cat !== "all" && p.cat !== cat) return false;
    return true;
  });

  $("#shop-grid").innerHTML = list.length ? list.map(p => {
    const inCart = state.cart.find(c => c.id === p.id);
    const ctrl = inCart
      ? `<div class="qty-inline">
          <button onclick="changeQty(${p.id},-1)">−</button>
          <span class="q">${inCart.qty}</span>
          <button onclick="changeQty(${p.id},1)">+</button>
        </div>`
      : `<button class="add" onclick="addToCart(${p.id})">+ Add</button>`;
    return `
      <div class="prod-card">
        <div class="img">${p.img}</div>
        <h5>${p.name}</h5>
        <div class="meta">${p.cat} · ${p.unit}</div>
        <div class="p">${inr(p.price)}</div>
        <div class="health">❤️ ${p.health}/10</div>
        <div class="add-ctrl">${ctrl}</div>
      </div>`;
  }).join("")
    : `<p style="grid-column:1/-1;text-align:center;color:var(--muted);padding:20px;">No items match.</p>`;
}

$("#search").addEventListener("input", (e) => { shopFilter.q = e.target.value; renderProducts(); });
$$(".chip-row .chip[data-cat]").forEach(c => c.addEventListener("click", () => {
  $$(".chip-row .chip[data-cat]").forEach(x => x.classList.remove("active"));
  c.classList.add("active");
  shopFilter.cat = c.dataset.cat;
  renderProducts();
}));
$$(".view-toggle .vt").forEach(v => v.addEventListener("click", () => {
  shopFilter.view = v.dataset.view; renderShop();
}));

/* Voice search (Web Speech API) */
let voiceRec = null;
$("#voice-btn").addEventListener("click", async () => {
  // If already listening, stop instead of starting a new one
  if (voiceRec) { try { voiceRec.stop(); } catch (_) { } voiceRec = null; return; }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    toast("🎙️ Voice not supported — please use Chrome or Edge");
    return;
  }

  // Require secure context (localhost counts) — browsers block mic on plain http/other origins
  if (!window.isSecureContext && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
    toast("🔒 Voice needs HTTPS or localhost");
    return;
  }

  // Pre-request mic permission so we can give a clear error
  try {
    if (navigator.mediaDevices?.getUserMedia) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(t => t.stop()); // release immediately, SR opens its own
    }
  } catch (permErr) {
    toast("🚫 Microphone blocked. Click the 🔒 in the address bar → allow mic.");
    return;
  }

  const rec = new SR();
  voiceRec = rec;
  rec.lang = "en-IN";
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.continuous = false;

  $("#voice-btn").classList.add("listening");
  toast("🎙️ Listening... speak now");

  rec.onresult = (e) => {
    const text = e.results[0][0].transcript;
    $("#search").value = text;
    shopFilter.q = text;
    renderProducts();
    toast(`🎙️ Heard: "${text}"`);
  };

  rec.onerror = (e) => {
    const map = {
      "not-allowed": "🚫 Mic permission denied — allow it in the address bar",
      "service-not-allowed": "🚫 Mic blocked by system settings",
      "no-speech": "🤫 No speech detected — please try again",
      "aborted": "⏹️ Voice canceled",
      "audio-capture": "🎙️ No microphone found on this device",
      "network": "🌐 Network error — check your internet (voice uses Google's server)",
      "bad-grammar": "⚠️ Voice grammar error",
      "language-not-supported": "🌍 Language not supported"
    };
    toast(map[e.error] || `⚠️ Voice error: ${e.error || "unknown"}`);
  };

  rec.onend = () => {
    $("#voice-btn").classList.remove("listening");
    voiceRec = null;
  };

  try {
    rec.start();
  } catch (err) {
    toast(`⚠️ Can't start voice: ${err.message}`);
    $("#voice-btn").classList.remove("listening");
    voiceRec = null;
  }
});

/* Cart actions */
window.addToCart = function (id) {
  const p = byId(id);
  const existing = state.cart.find(c => c.id === id);
  if (existing) existing.qty++;
  else state.cart.push({ id, qty: 1 });
  saveState();
  updateCartBadge();
  renderProducts();

  const altId = HEALTH_SWAP[id];
  if (altId) {
    const alt = byId(altId);
    toast(`👉 AI: Try "${alt.name}" — healthier (❤️ ${alt.health}/10)`, 3400);
  } else {
    toast(`✅ ${p.name} added`);
  }
};

window.changeQty = function (id, d) {
  const i = state.cart.find(c => c.id === id);
  if (!i) return;
  i.qty += d;
  if (i.qty <= 0) state.cart = state.cart.filter(c => c.id !== id);
  saveState();
  renderShop();
};

window.removeFromCart = function (id) {
  state.cart = state.cart.filter(c => c.id !== id);
  saveState();
  renderShop();
};

window.swapItem = function (fromId, toId) {
  const item = state.cart.find(c => c.id === fromId);
  if (!item) return;
  const ex = state.cart.find(c => c.id === toId);
  const fromP = byId(fromId), toP = byId(toId);
  const saving = Math.max(0, (fromP.price - toP.price) * item.qty);
  state.stats.saved += saving;
  if (ex) { ex.qty += item.qty; state.cart = state.cart.filter(c => c.id !== fromId); }
  else item.id = toId;
  saveState();
  renderBasket();
  toast(`⚡ Swapped to ${toP.name}!`);
};

function updateCartBadge() {
  const n = state.cart.reduce((s, i) => s + i.qty, 0);
  $("#nav-cart-badge").textContent = n;
  $("#basket-count") && ($("#basket-count").textContent = n);
}

function calcHealthScore() {
  if (!state.cart.length) return 0;
  let s = 0, q = 0;
  state.cart.forEach(i => { const p = byId(i.id); if (p) { s += p.health * i.qty; q += i.qty; } });
  return q ? Math.round((s / q) * 10) : 0;
}

function renderBasket() {
  const wrap = $("#basket-list");
  const summary = $("#basket-summary");

  if (!state.cart.length) {
    wrap.innerHTML = `<p style="text-align:center;color:var(--muted);padding:30px;">Your basket is empty.</p>`;
    summary.classList.add("hidden");
    updateScore(); return;
  }

  wrap.innerHTML = state.cart.map(i => {
    const p = byId(i.id);
    return `
      <div class="basket-item">
        <div class="emoji">${p.img}</div>
        <div class="info">
          <h5>${p.name}</h5>
          <div class="meta">❤️ ${p.health}/10 · ${inr(p.price)}/${p.unit}</div>
        </div>
        <div class="qty-inline" style="gap:6px;">
          <button onclick="changeQty(${p.id},-1)">−</button>
          <span class="q">${i.qty}</span>
          <button onclick="changeQty(${p.id},1)">+</button>
        </div>
        <button class="remove" onclick="removeFromCart(${p.id})">✕</button>
      </div>`;
  }).join("");

  // swaps
  const swaps = [];
  state.cart.forEach(i => {
    const p = byId(i.id);
    const altId = HEALTH_SWAP[i.id];
    if (altId) {
      const alt = byId(altId);
      const diff = (alt.price - p.price) * i.qty;
      swaps.push({ from: p, to: alt, diff, qty: i.qty });
    }
  });

  let swapHTML = `<h4>🤖 AI Swap Suggestions</h4>`;
  if (!swaps.length) swapHTML += `<p style="color:var(--muted);">✅ Your cart is already optimized!</p>`;
  else {
    swaps.forEach(s => {
      const txt = s.diff < 0 ? `save ${inr(-s.diff)}` : s.diff === 0 ? `same price` : `+${inr(s.diff)}`;
      swapHTML += `<div class="swap-item">
        <span>${s.from.img} → ${s.to.img} <b>${s.to.name}</b> <span class="muted small">(${txt}, ❤️ +${s.to.health - s.from.health})</span></span>
        <button onclick="swapItem(${s.from.id}, ${s.to.id})">Swap</button>
      </div>`;
    });
  }
  $("#swap-box").innerHTML = swapHTML;

  const total = state.cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
  $("#basket-items").textContent = state.cart.reduce((s, i) => s + i.qty, 0);
  $("#basket-total").textContent = inr(total);
  summary.classList.remove("hidden");
  updateScore();
}

function updateScore() {
  const s = calcHealthScore();
  $("#score-label").textContent = `${s} / 100`;
  $(".health-meter").style.background = `conic-gradient(var(--teal-glow) ${s}%, var(--glass) ${s}%)`;
}

$("#checkout-btn").addEventListener("click", async () => {
  const total = state.cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
  const hs = calcHealthScore();

  // Try backend: sync cart items then checkout
  if (API.token) {
    try {
      // Sync local cart to server (parallel push)
      await API.clearCart().catch(() => { });
      await Promise.all(state.cart.map(i => API.addToCart(i.id, i.qty)));
      const r = await API.checkout(state.stats.saved || 0);
      state.stats.spent = (state.stats.spent || 0) + r.order.total;
      state.stats.orders = (state.stats.orders || 0) + 1;
      const d = new Date().getDay();
      state.stats.weekly[d] = (state.stats.weekly[d] || 0) + r.order.total;
      state.cart = [];
      saveState();
      toast(`🎉 Order #${r.order.id} saved to DB! ${inr(r.order.total)} · Health ${r.order.healthScore}/100`);
      setTimeout(() => navigate("home"), 1000);
      return;
    } catch (err) {
      console.warn("Backend checkout failed, using local:", err.message);
    }
  }

  // Local fallback
  state.stats.spent += total;
  state.stats.orders++;
  const d = new Date().getDay();
  state.stats.weekly[d] = (state.stats.weekly[d] || 0) + total;
  state.cart = [];
  saveState();
  toast(`🎉 Order placed! ${inr(total)} · Health ${hs}/100`);
  setTimeout(() => navigate("home"), 1000);
});

/* =========================================================
   AI BUILDER
   ========================================================= */
$$("#suggest-chips .chip").forEach(c => c.addEventListener("click", () => {
  $("#ai-prompt").value = c.dataset.p;
}));

$("#build-btn").addEventListener("click", () => {
  const prompt = ($("#ai-prompt").value || "").toLowerCase().trim();
  if (!prompt) { toast("⚠️ Enter a prompt first"); return; }

  // Parse budget: look for ₹NNNN or "under NNNN"
  const budgetMatch = prompt.match(/(?:under|below|₹|rs|rupees?)\s*(\d{3,5})/i) || prompt.match(/(\d{3,5})/);
  const budget = budgetMatch ? +budgetMatch[1] : 2000;

  // Detect goals / tags
  const goals = [];
  if (/weight loss|lose weight|slim/.test(prompt)) goals.push("weight loss");
  if (/muscle|protein|gain|gym|workout/.test(prompt)) goals.push("protein", "muscle gain");
  if (/heart|cardio/.test(prompt)) goals.push("heart");
  if (/diabet/.test(prompt)) goals.push("diabetic", "diabetic-alt");
  if (/breakfast/.test(prompt)) goals.push("breakfast");
  if (/healthy/.test(prompt)) goals.push("healthy");
  if (/vegan/.test(prompt)) goals.push("vegan");
  if (/fiber/.test(prompt)) goals.push("fiber");

  // Score each product: +5 per matched tag, +health score, -price penalty
  const scored = PRODUCTS.map(p => {
    let sc = p.health;
    goals.forEach(g => { if (p.tags.some(t => t.includes(g))) sc += 6; });
    if (p.tags.includes("regular")) sc -= 4;
    return { p, sc };
  }).filter(x => x.sc > 6).sort((a, b) => b.sc - a.sc);

  // Greedy pack into budget, 1 qty each, diversify categories
  const picked = [];
  const catCount = {};
  let total = 0;
  for (const { p } of scored) {
    if (total + p.price > budget) continue;
    catCount[p.cat] = catCount[p.cat] || 0;
    if (catCount[p.cat] >= 2) continue;
    picked.push(p);
    catCount[p.cat]++;
    total += p.price;
    if (picked.length >= 10) break;
  }

  if (!picked.length) {
    $("#builder-output").innerHTML = `<div class="glass-card"><p>🤖 Couldn't find matching items in budget. Try raising it.</p></div>`;
    return;
  }

  const rows = picked.map(p => `
    <div class="bi">
      <span>${p.img} <b>${p.name}</b> <span class="muted small">· ❤️ ${p.health}/10</span></span>
      <span style="color:var(--teal-glow);font-weight:600;">${inr(p.price)}</span>
    </div>`).join("");

  $("#builder-output").innerHTML = `
    <div class="glass-card builder-result">
      <h4>🤖 AI Built Your Cart</h4>
      <p class="muted small">Matched ${picked.length} items · Total ${inr(total)} / budget ${inr(budget)}</p>
      ${rows}
      <button class="btn-glow add-all" onclick="addAllToCart([${picked.map(p => p.id).join(",")}])">+ Add All to Cart</button>
    </div>`;
});

window.addAllToCart = function (ids) {
  ids.forEach(id => {
    const ex = state.cart.find(c => c.id === id);
    if (ex) ex.qty++;
    else state.cart.push({ id, qty: 1 });
  });
  saveState(); updateCartBadge();
  toast(`✅ Added ${ids.length} items to cart!`);
};

/* =========================================================
   MEAL PLANNER
   ========================================================= */
let mealGoal = "Balanced";
$$("#meal-goals .chip").forEach(c => c.addEventListener("click", () => {
  $$("#meal-goals .chip").forEach(x => x.classList.remove("active"));
  c.classList.add("active");
  mealGoal = c.dataset.goal;
  renderMealPlan();
}));

function renderMealPlan() {
  const plan = MEAL_PLANS[mealGoal] || MEAL_PLANS["Balanced"];
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  $("#meal-plan").innerHTML = plan.map((d, i) => {
    const total = d.b.cal + d.l.cal + d.d.cal;
    return `
      <div class="day-card" onclick="this.classList.toggle('open')">
        <div class="day-head">
          <div>${days[i]} <span class="muted small" style="margin-left:8px;">${mealGoal}</span></div>
          <div><span class="cal">${total} kcal</span> <span class="arrow">▾</span></div>
        </div>
        <div class="day-body">
          <div class="meal-list">
            <div class="meal"><div class="mi">${d.b.img}</div><div class="mt"><b>${d.b.name}</b><p>Breakfast</p></div><div class="mcal">${d.b.cal} kcal</div></div>
            <div class="meal"><div class="mi">${d.l.img}</div><div class="mt"><b>${d.l.name}</b><p>Lunch</p></div><div class="mcal">${d.l.cal} kcal</div></div>
            <div class="meal"><div class="mi">${d.d.img}</div><div class="mt"><b>${d.d.name}</b><p>Dinner</p></div><div class="mcal">${d.d.cal} kcal</div></div>
          </div>
        </div>
      </div>`;
  }).join("");
}

/* =========================================================
   INSIGHTS
   ========================================================= */
function renderInsights() {
  // Populate demo weekly data if empty
  if (state.stats.weekly.every(v => v === 0)) {
    state.stats.weekly = [420, 680, 310, 520, 890, 640, 380];
  }

  $("#stat-spent").textContent = inr(state.stats.spent || 0);
  $("#stat-health").textContent = calcHealthScore() || 72;
  $("#stat-saved").textContent = inr(state.stats.saved || 0);
  $("#stat-orders").textContent = state.stats.orders || 0;

  // Bar chart
  const labels = ["M", "T", "W", "T", "F", "S", "S"];
  const max = Math.max(...state.stats.weekly, 100);
  $("#bar-chart").innerHTML = state.stats.weekly.map((v, i) => {
    const h = (v / max) * 100;
    return `<div class="bar" style="height:${h}%" data-val="₹${v}"><span>${labels[i]}</span></div>`;
  }).join("");

  // Pie: health category distribution from cart (or demo)
  const cats = {};
  const source = state.cart.length ? state.cart : [{ id: 1, qty: 1 }, { id: 5, qty: 1 }, { id: 16, qty: 1 }, { id: 21, qty: 1 }, { id: 27, qty: 1 }];
  source.forEach(i => { const p = byId(i.id); if (p) cats[p.cat] = (cats[p.cat] || 0) + p.health * i.qty; });
  const total = Object.values(cats).reduce((s, v) => s + v, 0) || 1;
  const palette = ["#14b8a6", "#2dd4bf", "#5eead4", "#0f766e", "#0ea5e9", "#6366f1", "#f59e0b", "#ef4444"];
  let offset = 0;
  const segs = Object.entries(cats).map(([k, v], idx) => {
    const pct = (v / total) * 100;
    const start = offset; offset += pct;
    return { k, pct, color: palette[idx % palette.length], start, end: offset };
  });
  $("#pie").style.background = `conic-gradient(${segs.map(s => `${s.color} ${s.start}% ${s.end}%`).join(",")})`;
  $("#pie-legend").innerHTML = segs.map(s => `<div><i style="background:${s.color}"></i>${s.k} <b style="margin-left:auto;">${s.pct.toFixed(0)}%</b></div>`).join("");
}

/* =========================================================
   MONTHLY PLANNER
   ========================================================= */
$("#mp-budget").addEventListener("input", e => $("#mp-budget-val").textContent = e.target.value);
$("#mp-people").addEventListener("input", e => $("#mp-people-val").textContent = e.target.value + " people");

$("#mp-build").addEventListener("click", () => {
  const budget = +$("#mp-budget").value;
  const people = +$("#mp-people").value;
  renderMonthlyPlan(budget, people);
});

function renderMonthly() { /* no auto-render — waits for button */ }

function renderMonthlyPlan(budget, people) {
  // Monthly needs (per person per month)
  const essentials = [
    { id: 1, qty: 5, dur: "30 days" },  // brown rice 5kg
    { id: 3, qty: 5, dur: "30 days" },  // atta 5kg
    { id: 10, qty: 1.5, dur: "30 days" },
    { id: 13, qty: 15, dur: "30 days" },
    { id: 6, qty: 3, dur: "~24 days" },
    { id: 21, qty: 4, dur: "weekly x 4" },
    { id: 23, qty: 2, dur: "bi-weekly" },
    { id: 24, qty: 3, dur: "weekly" },
    { id: 17, qty: 2, dur: "weekly" },
    { id: 18, qty: 2, dur: "bi-weekly" },
    { id: 32, qty: 1, dur: "30 days" },
    { id: 36, qty: 1, dur: "60 days" },
    { id: 28, qty: 0.5, dur: "30 days" },
    { id: 5, qty: 1, dur: "30 days" }
  ];
  const picks = essentials.map(e => ({ ...e, qty: +(e.qty * people).toFixed(1), p: byId(e.id) }));
  picks.sort((a, b) => b.p.health - a.p.health);

  const plan = []; let total = 0;
  for (const it of picks) {
    let cost = it.p.price * it.qty;
    if (total + cost > budget) {
      // try reducing qty
      const remain = budget - total;
      const q = remain / it.p.price;
      if (q < it.qty * 0.3) continue;
      it.qty = +q.toFixed(1);
      cost = it.p.price * it.qty;
    }
    plan.push({ ...it, cost });
    total += cost;
  }

  const rows = plan.map(x => `
    <div class="mp-item">
      <div>${x.p.img} <b>${x.p.name}</b> <span class="muted small">${x.p.cat}</span></div>
      <div>${x.qty} ${x.p.unit} <span class="dur">${x.dur}</span></div>
      <div style="text-align:right;">${inr(x.cost)}</div>
    </div>`).join("");

  const pct = Math.min(100, (total / budget) * 100);
  $("#mp-output").innerHTML = `
    <div class="glass-card mp-result">
      <h4>🤖 AI Monthly Plan · ${people} person(s) · ${inr(budget)}</h4>
      <div class="progress-bar"><div style="height:100%;width:${pct}%;background:linear-gradient(90deg,var(--teal),var(--teal-glow));"></div></div>
      <p class="muted small" style="margin:8px 0 14px;">${inr(total)} used of ${inr(budget)} · surplus ${inr(Math.max(0, budget - total))}</p>
      ${rows}
      <div class="mp-item" style="background:rgba(20,184,166,0.15);font-weight:700;margin-top:8px;">
        <div>Total (${plan.length} items)</div><div></div><div style="text-align:right;">${inr(total)}</div>
      </div>
      <p class="muted small" style="margin-top:12px;">💡 This plan covers grains, proteins, veggies, fruits and essentials for a balanced month.</p>
    </div>`;
}

/* =========================================================
   AUTO REFILL
   ========================================================= */
async function renderRefill() {
  // Sync from backend if logged in
  if (API.token) {
    try {
      const r = await API.getRefills();
      state.refill = {};
      (r.refills || []).forEach(x => { if (x.enabled) state.refill[x.product_id] = true; });
      saveState();
    } catch (_) { }
  }
  const essentials = [1, 3, 6, 10, 13, 21, 24, 17, 32, 34, 5];
  $("#refill-list").innerHTML = essentials.map(id => {
    const p = byId(id);
    const freq = p.cat === "Dairy" ? "Weekly" : p.cat === "Fruit" || p.cat === "Veg" ? "Bi-weekly" : "Monthly";
    const on = !!state.refill[id];
    return `
      <div class="refill-row">
        <div class="info">
          <div class="e">${p.img}</div>
          <div>
            <div><b>${p.name}</b></div>
            <div class="freq">${freq} · ${inr(p.price)}/${p.unit}</div>
          </div>
        </div>
        <label class="toggle">
          <input type="checkbox" ${on ? "checked" : ""} onchange="toggleRefill(${id})" />
          <span class="slider"></span>
        </label>
      </div>`;
  }).join("");
}
window.toggleRefill = async function (id) {
  state.refill[id] = !state.refill[id];
  saveState();
  if (API.token) {
    try { await API.toggleRefill(id, state.refill[id]); } catch (_) { }
  }
  toast(state.refill[id] ? `🔁 ${byId(id).name} auto-refill ON` : `⏸️ ${byId(id).name} auto-refill OFF`);
};

/* =========================================================
   RECEIPT SCANNER (mock)
   ========================================================= */
$("#upload-box").addEventListener("click", () => $("#receipt-input").click());
$("#upload-box").addEventListener("dragover", e => { e.preventDefault(); $("#upload-box").classList.add("dragover"); });
$("#upload-box").addEventListener("dragleave", () => $("#upload-box").classList.remove("dragover"));
$("#upload-box").addEventListener("drop", e => {
  e.preventDefault();
  $("#upload-box").classList.remove("dragover");
  const file = e.dataTransfer.files[0];
  if (file) handleReceipt(file);
  else runMockScan(null);
});
$("#receipt-input").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) handleReceipt(file);
});

async function handleReceipt(file) {
  $("#scan-result").innerHTML = `<div class="glass-card"><p>🔍 Scanning receipt...</p></div>`;
  // Try backend first
  if (API.token) {
    try {
      const r = await API.scanReceipt(file);
      if (r.ok) {
        renderScanResult(r.items.map(i => ({ n: i.name, p: i.price })), r.total, r.confidence, true);
        state.stats.spent += r.total;
        state.stats.orders++;
        saveState();
        return;
      }
    } catch (err) {
      console.warn("Backend scan failed, using mock:", err.message);
    }
  }
  runMockScan(file);
}

function runMockScan() {
  setTimeout(() => {
    const items = [
      { n: "Brown Rice 5kg", p: 450 }, { n: "Toned Milk 2L", p: 108 },
      { n: "Eggs 1 dozen", p: 84 }, { n: "Spinach", p: 30 },
      { n: "Tomato 1kg", p: 35 }, { n: "Oats 500g", p: 180 }
    ];
    const total = items.reduce((s, i) => s + i.p, 0);
    renderScanResult(items, total, 94, false);
    state.stats.spent += total;
    state.stats.orders++;
    saveState();
  }, 1400);
}

function renderScanResult(items, total, confidence, fromDB) {
  $("#scan-result").innerHTML = `
    <div class="glass-card">
      <h4>📄 Receipt Scanned ${fromDB ? "<span class='muted small'>· saved to DB</span>" : ""}</h4>
      <p class="muted small" style="margin-bottom:12px;">${items.length} items detected · AI confidence: ${confidence}%</p>
      ${items.map(i => `<div class="scan-row"><span>${i.n}</span><span>${inr(i.p)}</span></div>`).join("")}
      <div class="scan-row" style="background:rgba(20,184,166,0.15);font-weight:700;margin-top:8px;">
        <span>Total</span><span>${inr(total)}</span>
      </div>
      <p class="muted small" style="margin-top:12px;">🤖 AI added ${inr(total)} to your monthly spending.</p>
    </div>`;
}

/* =========================================================
   PROFILE
   ========================================================= */
function renderProfile() {
  $("#profile-name").textContent = state.user?.name || "User";
  $("#profile-email").textContent = state.user?.email || "—";
  $("#profile-avatar").textContent = (state.user?.name || "U").charAt(0).toUpperCase();
  $("#pref-life").textContent = state.prefs.lifestyle || "—";
  $("#pref-goal").textContent = state.prefs.goal || "—";
  $("#pref-cond").textContent = (state.prefs.conditions || []).join(", ") || "None";
  $("#pref-budget").textContent = inr(state.prefs.budget || 0);
}

$("#logout-btn").addEventListener("click", () => {
  localStorage.removeItem("nutriai_remember");
  API.logout();
  state.user = null;
  state.onboarded = false;
  state.onboardStep = 1;
  saveState();
  $("#app").classList.add("hidden");
  showScreen("auth");
  toast("👋 Logged out");
});

/* =========================================================
   INIT
   ========================================================= */
loadState();
// Ensure splash shows initially
$("#splash").classList.add("active");
