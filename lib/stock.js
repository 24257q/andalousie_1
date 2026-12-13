// المخزون: تُخصم الكميات عندما يصبح الطلب «مؤكداً» أو «مسلَّماً»، وتعود إذا أُلغي أو حُذف.
// المنتج الذي كميته فارغة غير متتبع. الطلبات القديمة (stock_applied فارغ) لا تُلمس.
import { batch } from './db';
import { COUNTED_STATUSES } from './config';

const IN = COUNTED_STATUSES.map((s) => `'${s}'`).join(',');

const move = (sign, applied, cond) => [
  {
    sql: `UPDATE products SET stock = stock ${sign} (SELECT COALESCE(SUM(qty), 0) FROM order_items WHERE order_id = ? AND product_id = products.id)
          WHERE stock IS NOT NULL AND id IN (SELECT product_id FROM order_items WHERE order_id = ?)
            AND EXISTS (SELECT 1 FROM orders WHERE id = ? AND stock_applied = ${applied ? 0 : 1} AND ${cond})`,
  },
  { sql: `UPDATE orders SET stock_applied = ${applied ? 1 : 0} WHERE id = ? AND stock_applied = ${applied ? 0 : 1} AND ${cond}` },
];

// يضبط المخزون حسب حالة الطلب الحالية (آمن عند تكراره)
export async function syncStock(orderId) {
  const id = Number(orderId);
  const [take, takeMark] = move('-', true, `status IN (${IN})`);
  const [back, backMark] = move('+', false, `status NOT IN (${IN})`);
  await batch([
    { sql: take.sql, args: [id, id, id] },
    { sql: takeMark.sql, args: [id] },
    { sql: back.sql, args: [id, id, id] },
    { sql: backMark.sql, args: [id] },
  ]);
}

// قبل حذف طلب: إعادة كمياته إلى المخزون
export async function releaseStock(orderId) {
  const id = Number(orderId);
  const [back, backMark] = move('+', false, '1 = 1');
  await batch([
    { sql: back.sql, args: [id, id, id] },
    { sql: backMark.sql, args: [id] },
  ]);
}

