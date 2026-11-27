// عرض 28 نوفمبر: حساب عدد الطلبات التي استفادت منه (من قاعدة البيانات)
import { query } from './db';
import { promoState, PROMO } from './config';

// تُحسب فقط الطلبات التي أخذت أحد أسعار العرض الحالية (طلبات عرض 300 المنتهي لا تُحسب)
const PRICES = PROMO.tiers.map((t) => t.price);

export async function getPromo() {
  const [r] = await query(
    `SELECT COUNT(*) AS n FROM orders WHERE promo_value > 0 AND status <> 'cancelled' AND promo_price IN (${PRICES.map(() => '?').join(',')})`,
    PRICES
  );
  return promoState(Number(r.n));
}

export async function phoneUsedPromo(phone) {
  if (!phone) return false;
  const [r] = await query(`SELECT COUNT(*) AS n FROM orders WHERE phone = ? AND promo_value > 0 AND status <> 'cancelled'`, [phone]);
  return Number(r.n) > 0;
}
