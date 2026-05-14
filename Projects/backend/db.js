/* =========================================================
   SQLite database — NutriAI
   Auto-creates tables and seeds products on first run.
   ========================================================= */
const { DatabaseSync } = require("node:sqlite");
const path = require("path");
const bcrypt = require("bcryptjs");

const DB_PATH = path.join(__dirname, "nutriai.db");
const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

/* ---------------- SCHEMA ---------------- */
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  username   TEXT UNIQUE NOT NULL,
  email      TEXT UNIQUE NOT NULL,
  name       TEXT NOT NULL,
  password   TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS preferences (
  user_id    INTEGER PRIMARY KEY,
  lifestyle  TEXT,
  goal       TEXT,
  conditions TEXT,
  budget     INTEGER DEFAULT 3000,
  onboarded  INTEGER DEFAULT 0,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS products (
  id      INTEGER PRIMARY KEY,
  name    TEXT NOT NULL,
  cat     TEXT NOT NULL,
  price   REAL NOT NULL,
  unit    TEXT NOT NULL,
  img     TEXT,
  health  INTEGER NOT NULL,
  tags    TEXT
);

CREATE TABLE IF NOT EXISTS cart (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  qty        INTEGER NOT NULL DEFAULT 1,
  UNIQUE(user_id, product_id),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS orders (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL,
  total       REAL NOT NULL,
  health_score INTEGER,
  saved       REAL DEFAULT 0,
  items_json  TEXT NOT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS refill (
  user_id    INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  enabled    INTEGER DEFAULT 1,
  frequency  TEXT DEFAULT 'Monthly',
  PRIMARY KEY(user_id, product_id),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS receipts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL,
  total       REAL NOT NULL,
  items_json  TEXT NOT NULL,
  confidence  REAL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
`);

/* ---------------- SEED ---------------- */
const PRODUCTS = [
  { id:1,  name:"Brown Rice",        cat:"Grain",   price:90,  unit:"kg",    img:"🍚", health:9, tags:"healthy,fiber,weight loss,diabetic" },
  { id:2,  name:"White Rice",        cat:"Grain",   price:60,  unit:"kg",    img:"🍚", health:5, tags:"regular" },
  { id:3,  name:"Multigrain Atta",   cat:"Grain",   price:85,  unit:"kg",    img:"🌾", health:9, tags:"healthy,fiber,heart" },
  { id:4,  name:"Quinoa",            cat:"Grain",   price:280, unit:"500g",  img:"🌾", health:10,tags:"healthy,protein,weight loss" },
  { id:5,  name:"Oats",              cat:"Grain",   price:180, unit:"500g",  img:"🥣", health:10,tags:"healthy,heart,weight loss,fiber,breakfast" },
  { id:6,  name:"Eggs",              cat:"Protein", price:84,  unit:"dozen", img:"🥚", health:9, tags:"protein,muscle gain,breakfast" },
  { id:7,  name:"Chicken Breast",    cat:"Protein", price:280, unit:"kg",    img:"🍗", health:9, tags:"protein,muscle gain,non-veg" },
  { id:8,  name:"Paneer",            cat:"Protein", price:90,  unit:"250g",  img:"🧀", health:8, tags:"protein,veg,muscle gain" },
  { id:9,  name:"Tofu",              cat:"Protein", price:120, unit:"250g",  img:"🧈", health:9, tags:"protein,vegan,muscle gain" },
  { id:10, name:"Toor Dal",          cat:"Protein", price:140, unit:"kg",    img:"🫘", health:9, tags:"protein,veg,fiber" },
  { id:11, name:"Chickpeas",         cat:"Protein", price:110, unit:"kg",    img:"🫛", health:9, tags:"protein,veg,fiber,weight loss" },
  { id:12, name:"Greek Yogurt",      cat:"Dairy",   price:95,  unit:"500g",  img:"🥣", health:9, tags:"protein,muscle gain,breakfast" },
  { id:13, name:"Toned Milk",        cat:"Dairy",   price:54,  unit:"L",     img:"🥛", health:8, tags:"healthy,calcium" },
  { id:14, name:"Full Cream Milk",   cat:"Dairy",   price:60,  unit:"L",     img:"🥛", health:6, tags:"regular" },
  { id:15, name:"Almond Milk",       cat:"Dairy",   price:180, unit:"L",     img:"🥛", health:9, tags:"vegan,lactose-free,healthy" },
  { id:16, name:"Apple",             cat:"Fruit",   price:180, unit:"kg",    img:"🍎", health:10,tags:"healthy,heart,fiber" },
  { id:17, name:"Banana",            cat:"Fruit",   price:50,  unit:"dozen", img:"🍌", health:9, tags:"healthy,energy,breakfast" },
  { id:18, name:"Orange",            cat:"Fruit",   price:80,  unit:"kg",    img:"🍊", health:9, tags:"healthy,vitamin c" },
  { id:19, name:"Avocado",           cat:"Fruit",   price:180, unit:"pc",    img:"🥑", health:10,tags:"healthy,heart,weight loss,fat" },
  { id:20, name:"Berries Mix",       cat:"Fruit",   price:220, unit:"200g",  img:"🫐", health:10,tags:"healthy,antioxidant,heart" },
  { id:21, name:"Spinach",           cat:"Veg",     price:30,  unit:"bunch", img:"🥬", health:10,tags:"healthy,iron,weight loss" },
  { id:22, name:"Broccoli",          cat:"Veg",     price:80,  unit:"kg",    img:"🥦", health:10,tags:"healthy,weight loss,fiber" },
  { id:23, name:"Carrot",            cat:"Veg",     price:40,  unit:"kg",    img:"🥕", health:10,tags:"healthy,eye,fiber" },
  { id:24, name:"Tomato",            cat:"Veg",     price:35,  unit:"kg",    img:"🍅", health:9, tags:"healthy" },
  { id:25, name:"Bell Pepper",       cat:"Veg",     price:120, unit:"kg",    img:"🫑", health:9, tags:"healthy,vitamin c" },
  { id:26, name:"Potato",            cat:"Veg",     price:30,  unit:"kg",    img:"🥔", health:6, tags:"regular" },
  { id:27, name:"Mixed Nuts",        cat:"Snack",   price:250, unit:"250g",  img:"🥜", health:10,tags:"healthy,protein,heart,muscle gain" },
  { id:28, name:"Dark Chocolate",    cat:"Snack",   price:150, unit:"100g",  img:"🍫", health:7, tags:"healthy,antioxidant" },
  { id:29, name:"Fried Chips",       cat:"Snack",   price:50,  unit:"pack",  img:"🍟", health:2, tags:"regular" },
  { id:30, name:"Biscuits",          cat:"Snack",   price:40,  unit:"pack",  img:"🍪", health:4, tags:"regular" },
  { id:31, name:"Olive Oil",         cat:"Oil",     price:450, unit:"L",     img:"🫒", health:10,tags:"healthy,heart" },
  { id:32, name:"Mustard Oil",       cat:"Oil",     price:160, unit:"L",     img:"🛢️", health:8, tags:"healthy" },
  { id:33, name:"Refined Oil",       cat:"Oil",     price:140, unit:"L",     img:"🛢️", health:4, tags:"regular" },
  { id:34, name:"Honey",             cat:"Snack",   price:220, unit:"500g",  img:"🍯", health:9, tags:"healthy,natural,diabetic-alt" },
  { id:35, name:"White Sugar",       cat:"Snack",   price:45,  unit:"kg",    img:"🍬", health:2, tags:"regular" },
  { id:36, name:"Jaggery",           cat:"Snack",   price:70,  unit:"kg",    img:"🟫", health:8, tags:"healthy,natural" }
];

function seed() {
  const count = db.prepare("SELECT COUNT(*) AS c FROM products").get().c;
  if (count === 0) {
    const ins = db.prepare("INSERT INTO products (id,name,cat,price,unit,img,health,tags) VALUES (?,?,?,?,?,?,?,?)");
    db.exec("BEGIN");
    try {
      PRODUCTS.forEach(p => ins.run(p.id, p.name, p.cat, p.price, p.unit, p.img, p.health, p.tags));
      db.exec("COMMIT");
    } catch (e) { db.exec("ROLLBACK"); throw e; }
    console.log(`✅ Seeded ${PRODUCTS.length} products.`);
  }

  // Seed admin user
  const adminExists = db.prepare("SELECT id FROM users WHERE username=?").get("admin");
  if (!adminExists) {
    const hash = bcrypt.hashSync("admin123", 10);
    const info = db.prepare("INSERT INTO users (username,email,name,password) VALUES (?,?,?,?)")
                  .run("admin", "admin@nutriai.app", "Admin User", hash);
    const adminId = Number(info.lastInsertRowid);
    db.prepare("INSERT INTO preferences (user_id, lifestyle, goal, conditions, budget, onboarded) VALUES (?,?,?,?,?,?)")
      .run(adminId, "Vegetarian", "Maintain", "None", 3000, 1);
    console.log("✅ Seeded admin user (admin / admin123).");
  }
}
seed();

if (require.main === module && process.argv.includes("--seed")) {
  console.log("Seed complete.");
  process.exit(0);
}

module.exports = db;
