import { query } from './db';
import { COUNTED_STATUSES } from './config';

const IN = `o.status IN (${COUNTED_STATUSES.map((s) => `'${s}'`).join(',')})`;

// تاريخ اليوم بصيغة YYYY-MM-DD (توقيت موريتانيا = UTC)
export const today = () => new Date().toISOString().slice(0, 10);
export const thisMonth = () => today().slice(0, 7);

export function dayRange(d) {
  const next = new Date(`${d}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return [d, next.toISOString().slice(0, 10)];
}

export function monthRange(ym) {
  const [y, m] = ym.split('-').map(Number);
  const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
  return [`${ym}-01`, `${next}-01`];
}

export const validMonth = (m) => (/^\d{4}-(0[1-9]|1[0-2])$/.test(m || '') ? m : thisMonth());

// ملخص: عدد الطلبات، المبيعات، الربح، التوصيل
export async function summary([start, end]) {
  const [o] = await query(
    `SELECT COUNT(*) AS orders,
            COALESCE(SUM(o.subtotal - o.discount), 0) AS sales,
            COALESCE(SUM(o.delivery_fee), 0) AS delivery,
            COALESCE(SUM(o.discount), 0) AS discount
     FROM orders o WHERE ${IN} AND o.created_at >= ? AND o.created_at < ?`,
    [start, end]
  );
  const [i] = await query(
    `SELECT COALESCE(SUM((i.price - i.cost) * i.qty), 0) AS gross, COALESCE(SUM(i.qty), 0) AS units
     FROM order_items i JOIN orders o ON o.id = i.order_id
     WHERE ${IN} AND o.created_at >= ? AND o.created_at < ?`,
    [start, end]
  );
  return {
    orders: Number(o.orders),
    sales: Number(o.sales),
    delivery: Number(o.delivery),
    units: Number(i.units),
    profit: Number(i.gross) - Number(o.discount),
  };
}

export async function bySource([start, end]) {
  return query(
    `SELECT o.source, COUNT(*) AS orders, COALESCE(SUM(o.subtotal - o.discount), 0) AS sales
     FROM orders o WHERE ${IN} AND o.created_at >= ? AND o.created_at < ? GROUP BY o.source`,
    [start, end]
  );
}

export async function topProducts([start, end], limit = 10) {
  return query(
    `SELECT i.code, i.name, SUM(i.qty) AS qty, SUM(i.price * i.qty) AS revenue, SUM((i.price - i.cost) * i.qty) AS profit
     FROM order_items i JOIN orders o ON o.id = i.order_id
     WHERE ${IN} AND o.created_at >= ? AND o.created_at < ?
     GROUP BY i.code, i.name ORDER BY qty DESC, revenue DESC LIMIT ?`,
    [start, end, limit]
  );
}

export async function daily([start, end]) {
  return query(
    `SELECT substr(o.created_at, 1, 10) AS day, COUNT(*) AS orders, SUM(o.subtotal - o.discount) AS sales
     FROM orders o WHERE ${IN} AND o.created_at >= ? AND o.created_at < ?
     GROUP BY day ORDER BY day`,
    [start, end]
  );
}

export async function customers() {
  return query(
    `SELECT phone, MAX(customer_name) AS name, COUNT(*) AS orders,
            SUM(CASE WHEN status IN (${COUNTED_STATUSES.map((s) => `'${s}'`).join(',')}) THEN total ELSE 0 END) AS spent,
            MAX(created_at) AS last_order
     FROM orders WHERE phone <> '' GROUP BY phone ORDER BY last_order DESC`
  );
}
