// ذاكرة المحادثات للرد الآلي: آخر الرسائل لكل زبون (تُحذف بعد 30 يوماً)، وإيقاف البوت عندما يرد بابو بنفسه.
// الجداول تُنشأ عند أول رسالة فقط (لا تلمس جداول المحل).
import { run, query } from '../db';

let ready;
function init() {
  ready ??= (async () => {
    await run(`CREATE TABLE IF NOT EXISTS wa_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      wa_id TEXT NOT NULL,
      msg_id TEXT UNIQUE,
      role TEXT NOT NULL,
      body TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`);
    await run(`CREATE INDEX IF NOT EXISTS idx_wa_messages_wa ON wa_messages(wa_id, created_at)`);
    await run(`CREATE TABLE IF NOT EXISTS wa_pause (wa_id TEXT PRIMARY KEY, until TEXT NOT NULL, reason TEXT DEFAULT '')`);
  })().catch((e) => {
    ready = null;
    throw e;
  });
  return ready;
}

// يحفظ رسالة. يرجع false إذا كانت محفوظة من قبل (ميتا تعيد إرسال نفس الرسالة أحياناً).
export async function save(waId, role, body, msgId = null) {
  await init();
  if (Math.random() < 0.02) await run(`DELETE FROM wa_messages WHERE created_at < datetime('now', '-30 days')`);
  const r = await run(`INSERT OR IGNORE INTO wa_messages (wa_id, msg_id, role, body) VALUES (?, ?, ?, ?)`, [waId, msgId, role, String(body).slice(0, 2000)]);
  return r.rowsAffected > 0;
}

// آخر الرسائل خلال 24 ساعة (الأقدم أولاً)
export async function history(waId, limit = 12) {
  await init();
  const rows = await query(
    `SELECT role, body FROM wa_messages WHERE wa_id = ? AND created_at > datetime('now', '-1 day') ORDER BY id DESC LIMIT ?`,
    [waId, limit]
  );
  return rows.reverse();
}

// عدد ردود البوت اليوم لهذا الزبون (حد أقصى لحماية الكلفة)
export async function botRepliesToday(waId) {
  await init();
  const r = await query(`SELECT COUNT(*) AS n FROM wa_messages WHERE wa_id = ? AND role = 'bot' AND created_at > datetime('now', '-1 day')`, [waId]);
  return Number(r[0].n);
}

export async function pause(waId, hours, reason) {
  await init();
  await run(
    `INSERT INTO wa_pause (wa_id, until, reason) VALUES (?, datetime('now', ?), ?)
     ON CONFLICT(wa_id) DO UPDATE SET until = excluded.until, reason = excluded.reason`,
    [waId, `+${Number(hours)} hours`, reason]
  );
}

export async function isPaused(waId) {
  await init();
  const r = await query(`SELECT 1 FROM wa_pause WHERE wa_id = ? AND until > datetime('now')`, [waId]);
  return r.length > 0;
}
