/* =========================================================
   NutriAI API client — wraps fetch() calls to the backend.
   Backend expected at same origin (served by Express) or
   set API_BASE below to point to a different host.
   ========================================================= */
// Auto-detect: use same origin if served by Express (port 5000),
// otherwise assume backend is on localhost:5000 (for VSCode Live Server)
const API_BASE = (location.port === "5000" || location.port === "")
  ? ""
  : "http://localhost:5000";
const TOKEN_KEY = "nutriai_token";

const API = {
  /* ---- token management ---- */
  get token() { return localStorage.getItem(TOKEN_KEY); },
  set token(t) { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); },

  async _req(path, opts = {}) {
    const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
    if (API.token) headers.Authorization = "Bearer " + API.token;
    const res = await fetch(API_BASE + path, { ...opts, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  },

  /* ---- auth ---- */
  signup(name, email, password) {
    return API._req("/api/auth/signup", { method: "POST", body: JSON.stringify({ name, email, password }) });
  },
  login(username, password) {
    return API._req("/api/auth/login",  { method: "POST", body: JSON.stringify({ username, password }) });
  },
  me()                   { return API._req("/api/auth/me"); },

  /* ---- products ---- */
  products(params = {})  {
    const q = new URLSearchParams(params).toString();
    return API._req("/api/products" + (q ? "?" + q : ""));
  },

  /* ---- cart ---- */
  getCart()              { return API._req("/api/cart"); },
  addToCart(product_id, qty = 1) {
    return API._req("/api/cart", { method: "POST", body: JSON.stringify({ product_id, qty }) });
  },
  setQty(product_id, qty) {
    return API._req("/api/cart/" + product_id, { method: "PATCH", body: JSON.stringify({ qty }) });
  },
  removeFromCart(product_id) {
    return API._req("/api/cart/" + product_id, { method: "DELETE" });
  },
  swap(from_id, to_id)   {
    return API._req("/api/cart/swap", { method: "POST", body: JSON.stringify({ from_id, to_id }) });
  },
  clearCart()            { return API._req("/api/cart", { method: "DELETE" }); },

  /* ---- orders ---- */
  checkout(saved = 0)    {
    return API._req("/api/orders/checkout", { method: "POST", body: JSON.stringify({ saved }) });
  },
  orders()               { return API._req("/api/orders"); },

  /* ---- preferences ---- */
  getPrefs()             { return API._req("/api/prefs"); },
  setPrefs(prefs)        { return API._req("/api/prefs",  { method: "PUT",  body: JSON.stringify(prefs) }); },

  /* ---- refill ---- */
  getRefills()           { return API._req("/api/refill"); },
  toggleRefill(product_id, enabled, frequency) {
    return API._req("/api/refill/toggle", { method: "POST", body: JSON.stringify({ product_id, enabled, frequency }) });
  },

  /* ---- AI ---- */
  aiBuild(prompt)        { return API._req("/api/ai/build",   { method: "POST", body: JSON.stringify({ prompt }) }); },
  aiMonthly(budget, people) {
    return API._req("/api/ai/monthly", { method: "POST", body: JSON.stringify({ budget, people }) });
  },
  aiMeal(goal)           { return API._req("/api/ai/meal?goal=" + encodeURIComponent(goal)); },
  aiSwap(productId)      { return API._req("/api/ai/swap/" + productId); },

  /* ---- scanner ---- */
  scanReceipt(file) {
    const fd = new FormData();
    fd.append("receipt", file);
    const headers = {};
    if (API.token) headers.Authorization = "Bearer " + API.token;
    return fetch(API_BASE + "/api/scanner/upload", { method: "POST", headers, body: fd })
      .then(r => r.json());
  },

  /* ---- insights ---- */
  insights()             { return API._req("/api/insights"); },

  /* ---- meta ---- */
  isOnline() {
    return fetch(API_BASE + "/api/health").then(r => r.ok).catch(() => false);
  },
  logout() { API.token = null; }
};

window.API = API;
