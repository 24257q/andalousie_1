// برنامج الولاء: يُحسب من المبيعات المسجلة حسب رقم هاتف الزبون
import { query } from './db';
import { LOYALTY, COUNTED_STATUSES, normPhone } from './config';

const IN_STATUS = COUNTED_STATUSES.map((s) => `'${s}'`).join(',');
const IN_CATS = LOYALTY.categories.map((c) => `'${c}'`).join(',');

// تحويل أرقام العطور والمكافآت إلى ملخص
export function summarize(bought = 0, used = 0) {
  const perfumes = Math.max(0, Number(bought) || 0);
  const earned = Math.floor(perfumes / LOYALTY.every);
  const usedN = Number(used) || 0;
  const progress = perfumes % LOYALTY.every;
  return {
    perfumes, // عدد العطور المشتراة (بدون العطور المجانية)
    earned, // عدد العطور المجانية المكتسبة
    used: usedN, // عدد العطور المجانية المستعملة
    available: Math.max(0, earned - usedN), // مكافآت متاحة الآن
    progress, // التقدم نحو المكافأة القادمة (0..9)
    toNext: LOYALTY.every - progress, // كم عطراً بقي
    every: LOYALTY.every,
  };
}

// excludeOrderId: لحساب الرصيد كما كان قبل طلب معيّن (مثلاً في الفاتورة)
export async function loyaltyFor(phone, { beforeOrderId } = {}) {
  const p = normPhone(phone);
  if (!p) return null;
  const before = beforeOrderId ? 'AND o.id < ?' : '';
  const args = beforeOrderId ? [p, beforeOrderId] : [p];
  const [b] = await query(
    `SELECT COALESCE(SUM(i.qty), 0) AS units
     FROM order_items i JOIN orders o ON o.id = i.order_id JOIN products pr ON pr.id = i.product_id
     WHERE o.phone = ? AND o.status IN (${IN_STATUS}) AND pr.category IN (${IN_CATS}) ${before}`,
    args
  );
  const [r] = await query(
    `SELECT COALESCE(SUM(CASE WHEN o.status IN (${IN_STATUS}) THEN o.reward ELSE 0 END), 0) AS free_counted,
            COALESCE(SUM(CASE WHEN o.status <> 'cancelled' THEN o.reward ELSE 0 END), 0) AS used
     FROM orders o WHERE o.phone = ? ${before}`,
    args
  );
  // العطر المجاني لا يُحسب ضمن العطور المشتراة
  return { phone: p, ...summarize(Number(b.units) - Number(r.free_counted), r.used) };
}

// رصيد كل الزبائن دفعة واحدة (لصفحة الزبائن)
export async function loyaltyAll() {
  const bought = await query(
    `SELECT o.phone, COALESCE(SUM(i.qty), 0) AS units
     FROM order_items i JOIN orders o ON o.id = i.order_id JOIN products pr ON pr.id = i.product_id
     WHERE o.phone <> '' AND o.status IN (${IN_STATUS}) AND pr.category IN (${IN_CATS})
     GROUP BY o.phone`
  );
  const rewards = await query(
    `SELECT phone,
            COALESCE(SUM(CASE WHEN status IN (${IN_STATUS}) THEN reward ELSE 0 END), 0) AS free_counted,
            COALESCE(SUM(CASE WHEN status <> 'cancelled' THEN reward ELSE 0 END), 0) AS used
     FROM orders WHERE phone <> '' GROUP BY phone`
  );
  const map = {};
  for (const r of rewards) map[r.phone] = { free: Number(r.free_counted), used: Number(r.used) };
  const out = {};
  for (const b of bought) out[b.phone] = summarize(Number(b.units) - (map[b.phone]?.free || 0), map[b.phone]?.used || 0);
  for (const phone of Object.keys(map)) if (!out[phone]) out[phone] = summarize(0, map[phone].used);
  return out;
}
