// بيانات المتجر المشتركة لكل صفحات الموقع
import { cookies } from 'next/headers';
import { query } from './db';
import { CATEGORIES, COUNTED_STATUSES } from './config';

export async function getLang() {
  return (await cookies()).get('lang')?.value === 'fr' ? 'fr' : 'ar';
}

export async function getProducts() {
  return query(
    `SELECT p.id, p.code, p.name, p.brand, p.category, p.family, p.size, p.price, p.sizes,
            p.description_ar, p.description_fr, p.image, p.gallery, p.notes_top, p.notes_heart, p.notes_base, p.stock, p.created_at,
            COALESCE(r.avg, 0) AS rating, COALESCE(r.n, 0) AS reviews
     FROM products p
     LEFT JOIN (SELECT product_id, AVG(rating) AS avg, COUNT(*) AS n FROM reviews WHERE approved = 1 GROUP BY product_id) r
       ON r.product_id = p.id
     WHERE p.active = 1 ORDER BY substr(p.code, 1, 1), CAST(substr(p.code, 2) AS INTEGER), p.code`
  );
}

export async function getBestIds() {
  const rows = await query(
    `SELECT i.product_id AS id, SUM(i.qty) AS sold FROM order_items i JOIN orders o ON o.id = i.order_id
     WHERE o.status IN (${COUNTED_STATUSES.map(() => '?').join(',')})
     GROUP BY i.product_id ORDER BY sold DESC LIMIT 8`,
    COUNTED_STATUSES
  );
  return rows.map((r) => r.id);
}

export const categoriesOf = (products) => CATEGORIES.filter((c) => products.some((p) => p.category === c.id));
