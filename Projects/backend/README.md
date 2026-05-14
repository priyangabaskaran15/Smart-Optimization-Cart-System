# NutriAI — Backend (IEEE Mini Project)

Full-stack AI Smart Grocery Assistant.
**Stack:** Node.js · Express · SQLite (better-sqlite3) · JWT · bcrypt · Multer

---

## 🚀 Quick Start

```bash
cd backend
npm install
npm start
```

Server starts on **http://localhost:5000** and also serves the frontend at `/`.

Open in your browser:
- **App:** http://localhost:5000
- **Health check:** http://localhost:5000/api/health

**Demo login:** `admin` / `admin123` (seeded automatically on first run)

---

## 🗄️ Database

SQLite file `nutriai.db` auto-created on first run in the `backend/` folder.

### Tables
| Table | Purpose |
|---|---|
| `users` | Accounts (bcrypt-hashed passwords) |
| `preferences` | Lifestyle, goal, conditions, budget, onboarded flag |
| `products` | 36-item grocery catalog (seeded) |
| `cart` | Per-user cart items |
| `orders` | Checkout history with health score + savings |
| `refill` | Auto-refill subscriptions per product |
| `receipts` | Scanner upload history with mock OCR items |

Re-seed manually: `npm run seed`

---

## 📡 REST API

All protected routes require header: `Authorization: Bearer <jwt>`

### Auth
| Method | Endpoint | Body | Auth |
|---|---|---|---|
| POST | `/api/auth/signup` | `{ name, email, password }` | — |
| POST | `/api/auth/login`  | `{ username, password }` | — |
| GET  | `/api/auth/me`     | — | ✅ |

### Products
| Method | Endpoint | Query |
|---|---|---|
| GET | `/api/products` | `?cat=Grain&q=rice` |
| GET | `/api/products/:id` | — |

### Cart (all ✅)
| Method | Endpoint | Body |
|---|---|---|
| GET    | `/api/cart` | — |
| POST   | `/api/cart` | `{ product_id, qty }` |
| PATCH  | `/api/cart/:productId` | `{ qty }` |
| DELETE | `/api/cart/:productId` | — |
| POST   | `/api/cart/swap` | `{ from_id, to_id }` |
| DELETE | `/api/cart` | clear all |

### Orders ✅
| Method | Endpoint | Body |
|---|---|---|
| POST | `/api/orders/checkout` | `{ saved }` |
| GET  | `/api/orders` | — |

### Preferences ✅
| Method | Endpoint | Body |
|---|---|---|
| GET | `/api/prefs` | — |
| PUT | `/api/prefs` | `{ lifestyle, goal, conditions[], budget, onboarded }` |

### Auto Refill ✅
| Method | Endpoint | Body |
|---|---|---|
| GET  | `/api/refill` | — |
| POST | `/api/refill/toggle` | `{ product_id, enabled, frequency }` |

### Receipt Scanner ✅
| Method | Endpoint | Body |
|---|---|---|
| POST | `/api/scanner/upload` | `multipart: receipt=<file>` |
| GET  | `/api/scanner` | — |

### Insights ✅
| Method | Endpoint |
|---|---|
| GET | `/api/insights` |

### AI endpoints ✅
| Method | Endpoint | Body/Query |
|---|---|---|
| POST | `/api/ai/build` | `{ prompt }` — parses prompt, returns cart |
| POST | `/api/ai/monthly` | `{ budget, people }` |
| GET  | `/api/ai/meal` | `?goal=Balanced` |
| GET  | `/api/ai/swap/:productId` | — |

---

## 🧪 Example cURL

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Get products
curl http://localhost:5000/api/products?cat=Fruit

# AI cart builder
TOKEN="paste-jwt-here"
curl -X POST http://localhost:5000/api/ai/build \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Healthy groceries under ₹2000 for muscle gain"}'
```

---

## 🏗️ Project Structure

```
AI SMART CART OPTIMIZER/
├── backend/
│   ├── server.js            # Express entrypoint
│   ├── db.js                # SQLite init + seed
│   ├── package.json
│   ├── middleware/
│   │   └── auth.js          # JWT verify + sign
│   └── routes/
│       ├── auth.js
│       ├── products.js
│       ├── cart.js
│       ├── orders.js
│       ├── prefs.js
│       ├── refill.js
│       ├── scanner.js
│       ├── insights.js
│       └── ai.js
└── grocery-v2/              # Frontend (served by Express)
    ├── index.html
    ├── style.css
    ├── api.js               # Fetch wrapper (calls backend)
    └── script.js            # UI + fallback logic
```

---

## 🧠 AI Logic (Server-side)

- **Health swap:** rule-map (White Rice→Brown Rice, Sugar→Honey, etc.)
- **Cart builder:** prompt parser (regex budget + goal keyword tags) → tag-scored greedy pack with category diversity cap
- **Monthly planner:** priority-weighted essentials scaled by people, greedy within budget with qty reduction fallback
- **Meal plans:** 4 goal-specific 7-day plans (Balanced / Weight Loss / Muscle Gain / Heart Health)

---

## 🔐 Security Notes

- Passwords hashed with **bcrypt** (10 rounds)
- JWT expires in **30 days** (configurable via `JWT_SECRET` env)
- CORS enabled for all origins (restrict in production via `cors({ origin: ... })`)
- SQL injection-safe: all queries use prepared statements (better-sqlite3)

---

## 🐛 Troubleshooting

| Issue | Fix |
|---|---|
| `Error: Cannot find module 'better-sqlite3'` | Run `npm install` in the `backend/` folder |
| `better-sqlite3` build fails on Windows | Install VS Build Tools or run with Node ≥ 20 which has prebuilt binaries |
| Frontend works but shows "Backend login failed" | Backend isn't running — start it with `npm start`. Frontend still works in offline mode via localStorage fallback |
| Port 5000 in use | `set PORT=5001 && npm start` (Windows) |

---

## 📚 IEEE Mini Project Checklist

- ✅ Full-stack: Frontend (HTML/CSS/JS) + Backend (Node/Express) + Database (SQLite)
- ✅ User authentication (signup, login, JWT, password hashing)
- ✅ CRUD operations (cart, orders, preferences, refill)
- ✅ AI features (health swaps, prompt-based cart builder, monthly planner, meal plans)
- ✅ File upload (receipt scanner with multer)
- ✅ Data persistence (SQLite with foreign keys)
- ✅ REST API with proper HTTP verbs and status codes
- ✅ Responsive UI (mobile + desktop)
- ✅ Modern design (glassmorphism, animations, dark theme)
- ✅ Graceful degradation (localStorage fallback when backend offline)
