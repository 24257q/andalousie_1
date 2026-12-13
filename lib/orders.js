import { query, batch } from './db';
import { SHOP, PAYMENTS, LOYALTY, normPhone, promoPick } from './config';
import { getPromo, phoneUsedPromo } from './promo';
import { sizesOf } from './product';
import { syncStock } from './stock';

const clean = (v, max = 300) => String(v ?? '').trim().slice(0, max);

// إنشاء طلب أو عملية بيع. الأسعار تُؤخذ دائماً من قاعدة البيانات وليس من المتصفح.
export async function createOrder(input) {
  const lines = (input.items || [])
    .map((i) => ({ id: Number(i.id), qty: Math.max(1, Math.min(999, Math.floor(Number(i.qty) || 0))), size: String(i.size || '') }))
    .filter((i) => i.id > 0);
  if (!lines.length) throw new Error('empty');

  const ids = [...new Set(lines.map((l) => l.id))];
  const products = await query(
    `SELECT id, code, name, category, size, price, cost, sizes FROM products WHERE id IN (${ids.map(() => '?').join(',')})`,
    ids
  );
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  // السعر حسب الحجم المختار (أو أول حجم إذا لم يُحدد)
  const items = lines
    .filter((l) => byId[l.id])
    .map((l) => {
      const p = byId[l.id];
      const sizes = sizesOf(p);
      const v = sizes.find((x) => x.s === l.size) || sizes[0];
      return { id: p.id, code: p.code, name: p.name, category: p.category, size: v.s, price: v.p, cost: v.c, qty: l.qty };
    });
  if (!items.length) throw new Error('empty');

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = input.delivery ? 1 : 0;
  const deliveryFee = delivery ? SHOP.deliveryFee : 0;
  // عطر مجاني (مكافأة الولاء): يجب أن يكون عطراً موجوداً في الطلب، ويُخصم سعر قطعة واحدة منه
  let reward = 0, rewardValue = 0, rewardItem = '';
  if (input.reward) {
    const it = items.find((i) => i.id === Number(input.reward.id) && (!input.reward.size || i.size === input.reward.size) && LOYALTY.categories.includes(i.category));
    if (!it) throw new Error('reward');
    reward = 1;
    rewardValue = it.price;
    rewardItem = `${it.code} ${it.name}${it.size ? ` (${it.size})` : ''}`;
  }
  // عرض 28 نوفمبر (طلبات الموقع فقط): عطر واحد بسعر العرض، مرة واحدة لكل رقم هاتف
  const phone = normPhone(clean(input.phone, 30));
  let promoPrice = 0, promoValue = 0, promoItem = '';
  if (input.source === 'site') {
    const promo = await getPromo();
    if (promo.active && !(await phoneUsedPromo(phone))) {
      const it = promoPick(items, promo.price);
      if (it) {
        promoPrice = promo.price;
        promoValue = it.price - promo.price;
        promoItem = `${it.code} ${it.name}${it.size ? ` (${it.size})` : ''}`;
      }
    }
  }
  const discount = Math.max(0, Math.min(subtotal, Math.floor(Number(input.discount) || 0) + rewardValue + promoValue));
  const total = subtotal - discount + deliveryFee;
  const payment = PAYMENTS.some((p) => p.id === input.payment) ? input.payment : 'cash';

  const results = await batch([
    {
      sql: `INSERT INTO orders (source, customer_name, phone, address, delivery, delivery_fee, payment, status, note, subtotal, discount, total, reward, reward_value, reward_item, promo_price, promo_value, promo_item, stock_applied)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      args: [
        input.source === 'shop' ? 'shop' : 'site',
        clean(input.customer_name, 100),
        phone,
        clean(input.address),
        delivery,
        deliveryFee,
        payment,
        input.status || 'new',
        clean(input.note, 500),
        subtotal,
        discount,
        total,
        reward,
        rewardValue,
        rewardItem,
        promoPrice,
        promoValue,
        promoItem,
      ],
    },
    ...items.map((i) => ({
      sql: `INSERT INTO order_items (order_id, product_id, code, name, size, qty, price, cost)
            VALUES ((SELECT MAX(id) FROM orders), ?, ?, ?, ?, ?, ?, ?)`,
      args: [i.id, i.code, i.name, i.size, i.qty, i.price, i.cost],
    })),
    'SELECT MAX(id) AS id FROM orders',
  ]);

  const id = Number(results.at(-1)[0].id);
  await syncStock(id);
  return { id, items, subtotal, deliveryFee, discount, total, promoPrice, promoValue, promoItem };
}

export async function getOrder(id) {
  const [order] = await query('SELECT * FROM orders WHERE id = ?', [id]);
  if (!order) return null;
  order.items = await query('SELECT * FROM order_items WHERE order_id = ? ORDER BY id', [id]);
  return order;
}
