// قاعدة البيانات: SQLite
// - على جهازك: ملف local.db (لا يحتاج أي إعداد)
// - بعد النشر: Turso (مجاني) عبر TURSO_DATABASE_URL و TURSO_AUTH_TOKEN
import { createClient } from '@libsql/client';
import { SEED_PRODUCTS, SEED_GALLERY, NEW_PRODUCTS_2026_11, NEW_IMAGES_2026_11, NEW_PRICE_CODES, NEW_PRICE } from './seed';
import { NOTES } from './ingredients';
import { normPhone } from './config';

const g = globalThis;

function client() {
  if (!g.__db) {
    g.__db = createClient({
      url: process.env.TURSO_DATABASE_URL || 'file:local.db',
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return g.__db;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    brand TEXT DEFAULT '',
    category TEXT NOT NULL,
    size TEXT DEFAULT '',
    price INTEGER NOT NULL DEFAULT 0,
    cost INTEGER NOT NULL DEFAULT 0,
    description_ar TEXT DEFAULT '',
    description_fr TEXT DEFAULT '',
    image TEXT DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source TEXT NOT NULL,
    customer_name TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    address TEXT DEFAULT '',
    delivery INTEGER NOT NULL DEFAULT 0,
    delivery_fee INTEGER NOT NULL DEFAULT 0,
    payment TEXT DEFAULT 'cash',
    status TEXT NOT NULL DEFAULT 'new',
    note TEXT DEFAULT '',
    subtotal INTEGER NOT NULL DEFAULT 0,
    discount INTEGER NOT NULL DEFAULT 0,
    total INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER,
    code TEXT,
    name TEXT,
    qty INTEGER NOT NULL,
    price INTEGER NOT NULL,
    cost INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    rating INTEGER NOT NULL,
    body TEXT DEFAULT '',
    approved INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_items_order ON order_items(order_id)`,
  `CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id)`,
];

// أعمدة أُضيفت لاحقاً (تُضاف تلقائياً لقواعد البيانات القديمة)
const EXTRA_COLUMNS = {
  products: {
    family: `TEXT DEFAULT ''`,
    sizes: `TEXT DEFAULT ''`, // JSON: [{"s":"50ml","p":800,"c":350}]
    notes_top: `TEXT DEFAULT ''`,
    notes_heart: `TEXT DEFAULT ''`,
    notes_base: `TEXT DEFAULT ''`,
    gallery: `TEXT DEFAULT ''`, // روابط صور إضافية، كل رابط في سطر
  },
  order_items: { size: `TEXT DEFAULT ''` },
  orders: {
    reward: `INTEGER NOT NULL DEFAULT 0`, // 1 = استُعمل عطر مجاني (مكافأة الولاء) في هذا الطلب
    reward_value: `INTEGER NOT NULL DEFAULT 0`, // قيمة العطر المجاني
    reward_item: `TEXT DEFAULT ''`, // أي عطر أُعطي مجاناً
    promo_price: `INTEGER NOT NULL DEFAULT 0`, // سعر العرض (عرض 28 نوفمبر) إن وُجد
    promo_value: `INTEGER NOT NULL DEFAULT 0`, // قيمة التخفيض بسبب العرض
    promo_item: `TEXT DEFAULT ''`, // أي عطر أخذ سعر العرض
  },
};

async function init() {
  const db = client();
  await db.batch(SCHEMA, 'write');
  for (const [table, cols] of Object.entries(EXTRA_COLUMNS)) {
    const existing = (await db.execute(`PRAGMA table_info(${table})`)).rows.map((c) => c.name);
    for (const [col, def] of Object.entries(cols)) {
      if (!existing.includes(col)) await db.execute(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
    }
  }
  const r = await db.execute('SELECT COUNT(*) AS n FROM products');
  if (Number(r.rows[0].n) === 0) {
    await db.batch(
      SEED_PRODUCTS.map((p) => ({
        sql: `INSERT INTO products (code, name, brand, category, size, price, cost, description_ar, description_fr, family, image)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [...p, `/products/${p[0].toLowerCase()}.webp`],
      })),
      'write'
    );
  }
  // دفعات عطور جديدة: تُضاف مرة واحدة فقط (إذا حذفتها من الأدمين لا تعود)
  const done = await db.execute(`SELECT 1 FROM meta WHERE key = 'products_2026_11'`);
  if (!done.rows.length) {
    await db.batch(
      [
        ...NEW_PRODUCTS_2026_11.map((p) => ({
          sql: `INSERT OR IGNORE INTO products (code, name, brand, category, size, price, cost, description_ar, description_fr, family, image)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '')`,
          args: p,
        })),
        `INSERT INTO meta (key, value) VALUES ('products_2026_11', datetime('now'))`,
      ],
      'write'
    );
  }
  // الدفعة الثانية: M104 + صور العطور الجديدة (لا تغيّر صورة أضفتها بنفسك من الأدمين)
  const done2 = await db.execute(`SELECT 1 FROM meta WHERE key = 'products_2026_11_b'`);
  if (!done2.rows.length) {
    await db.batch(
      [
        ...NEW_PRODUCTS_2026_11.map((p) => ({
          sql: `INSERT OR IGNORE INTO products (code, name, brand, category, size, price, cost, description_ar, description_fr, family, image)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '')`,
          args: p,
        })),
        `INSERT INTO meta (key, value) VALUES ('products_2026_11_b', datetime('now'))`,
      ],
      'write'
    );
  }
  // سعر العطور الجديدة (مرة واحدة فقط — بعدها تعدّل السعر من الأدمين كما تشاء)
  const done3 = await db.execute(`SELECT 1 FROM meta WHERE key = 'prices_new_1200'`);
  if (!done3.rows.length) {
    await db.batch(
      [
        ...NEW_PRICE_CODES.map((code) => ({ sql: `UPDATE products SET price = ? WHERE code = ?`, args: [NEW_PRICE, code] })),
        `INSERT INTO meta (key, value) VALUES ('prices_new_1200', datetime('now'))`,
      ],
      'write'
    );
  }
  // رفع سعر العطور من 800 إلى 1000 MRU (مرة واحدة فقط — بعدها تعدّل السعر من الأدمين كما تشاء)
  const done4 = await db.execute(`SELECT 1 FROM meta WHERE key = 'prices_800_to_1000'`);
  if (!done4.rows.length) {
    const rows = (await db.execute(`SELECT id, price, sizes FROM products`)).rows;
    const updates = [];
    for (const r of rows) {
      let sizes = String(r.sizes || '');
      let changed = false;
      try {
        const list = JSON.parse(sizes || '[]');
        if (Array.isArray(list) && list.some((x) => Number(x.p) === 800)) {
          sizes = JSON.stringify(list.map((x) => (Number(x.p) === 800 ? { ...x, p: 1000 } : x)));
          changed = true;
        }
      } catch {}
      const price = Number(r.price) === 800 ? 1000 : Number(r.price);
      if (changed || price !== Number(r.price)) {
        updates.push({ sql: `UPDATE products SET price = ?, sizes = ? WHERE id = ?`, args: [price, changed ? sizes : r.sizes, r.id] });
      }
    }
    await db.batch([...updates, `INSERT INTO meta (key, value) VALUES ('prices_800_to_1000', datetime('now'))`], 'write');
  }
  // صور العطور الجديدة: تُوضع فقط للمنتج الذي ليس له صورة (لا تغيّر صورة أضفتها بنفسك من الأدمين)
  await db.batch(
    NEW_IMAGES_2026_11.map((code) => ({
      sql: `UPDATE products SET image = ? WHERE code = ? AND COALESCE(image, '') = ''`,
      args: [`/products/${code.toLowerCase()}.webp`, code],
    })),
    'write'
  );
  // صور المعرض الجاهزة للمنتجات التي ليس لها معرض بعد
  await db.batch(
    Object.entries(SEED_GALLERY).map(([code, src]) => ({
      sql: `UPDATE products SET gallery = ? WHERE code = ? AND COALESCE(gallery, '') = ''`,
      args: [src, code],
    })),
    'write'
  );
  // توحيد أرقام الهواتف القديمة (لبرنامج الولاء): 36xxxxxx → 22236xxxxxx
  const phones = await db.execute(`SELECT DISTINCT phone FROM orders WHERE phone <> ''`);
  const fixes = phones.rows.map((r) => [r.phone, normPhone(r.phone)]).filter(([a, b]) => b && a !== b);
  if (fixes.length) {
    await db.batch(fixes.map(([a, b]) => ({ sql: 'UPDATE orders SET phone = ? WHERE phone = ?', args: [b, a] })), 'write');
  }
  // تعبئة المكونات العطرية للمنتجات التي ليست لها مكونات بعد
  const empty = await db.execute(`SELECT code FROM products WHERE COALESCE(notes_top, '') = '' AND COALESCE(notes_heart, '') = ''`);
  const fill = empty.rows.map((row) => row.code).filter((c) => NOTES[c]);
  if (fill.length) {
    await db.batch(
      fill.map((c) => ({ sql: 'UPDATE products SET notes_top = ?, notes_heart = ?, notes_base = ? WHERE code = ?', args: [...NOTES[c], c] })),
      'write'
    );
  }
}

async function ready() {
  if (!g.__dbReady) {
    g.__dbReady = init().catch((e) => {
      g.__dbReady = null;
      throw e;
    });
  }
  return g.__dbReady;
}

const toObjects = (r) => r.rows.map((row) => Object.fromEntries(r.columns.map((c, i) => [c, row[i]])));

// قراءة صفوف
export async function query(sql, args = []) {
  await ready();
  return toObjects(await client().execute({ sql, args }));
}

// تنفيذ أمر (إضافة / تعديل / حذف)
export async function run(sql, args = []) {
  await ready();
  return client().execute({ sql, args });
}

// عدة أوامر في عملية واحدة (كلها تنجح أو كلها تفشل)
export async function batch(statements) {
  await ready();
  const results = await client().batch(statements, 'write');
  return results.map(toObjects);
}
