// عرض 28 نوفمبر: حساب عدد الطلبات التي استفادت منه (من قاعدة البيانات)
import { query } from './db';
import { promoState } from './config';

export async function getPromo() {
  const [r] = await query(`SELECT COUNT(*) AS n FROM orders WHERE promo_value > 0 AND status <> 'cancelled'`);
  return promoState(Number(r.n));
}

export async function phoneUsedPromo(phone) {
  if (!phone) return false;
  const [r] = await query(`SELECT COUNT(*) AS n FROM orders WHERE phone = ? AND promo_value > 0 AND status <> 'cancelled'`, [phone]);
  return Number(r.n) > 0;
}
