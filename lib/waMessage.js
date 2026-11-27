// رسالة الطلب في واتساب: بسيطة وقصيرة
// الاسم، الهاتف، كل عطر في سطر (الكود + الاسم + السعر)، المجموع، ورقم حساب المحل
// (العنوان يظهر فقط إذا طلب الزبون التوصيل)
import { SHOP } from './config';

const L = {
  ar: { order: 'طلب رقم', newOrder: 'طلب جديد', name: 'الاسم', phone: 'الهاتف', address: 'العنوان', total: 'المجموع', account: 'رقم الحساب' },
  fr: { order: 'Commande n°', newOrder: 'Nouvelle commande', name: 'Nom', phone: 'Téléphone', address: 'Adresse', total: 'Total', account: 'Compte' },
};

const RLM = '‏'; // يجعل السطر العربي يُعرض من اليمين حتى مع الأسماء اللاتينية
const mru = (n) => `${Number(n || 0).toLocaleString('en-US')} ${SHOP.currency}`;

export function buildOrderMessage({ lang = 'ar', orderId, items, promo, form, total }) {
  const t = L[lang] || L.ar;
  const shop = lang === 'ar' ? SHOP.nameAr : SHOP.nameFr;
  const promoCode = promo ? String(promo.item).split(' ')[0] : null;
  let promoUsed = false;

  const perfumes = items.map((i) => {
    let price = i.price * i.qty;
    // العطر الذي أخذ سعر العرض: قطعة واحدة بسعر العرض والباقي بالسعر العادي
    if (!promoUsed && i.code === promoCode) {
      price = promo.price + i.price * (i.qty - 1);
      promoUsed = true;
    }
    return `${i.code} ${i.name}${i.qty > 1 ? ` ×${i.qty}` : ''}: ${mru(price)}`;
  });

  const account = SHOP.bankAccount?.number
    ? `${t.account}${SHOP.bankAccount.label ? ` (${SHOP.bankAccount.label})` : ''}: ${SHOP.bankAccount.number}`
    : null;

  const lines = [
    `*${shop}* — ${orderId ? `${t.order} ${orderId}` : t.newOrder}`,
    '',
    `${t.name}: ${form.customer_name.trim()}`,
    `${t.phone}: ${form.phone.trim()}`,
    form.delivery && form.address.trim() ? `${t.address}: ${form.address.trim()}` : null,
    '',
    ...perfumes,
    '',
    `*${t.total}: ${mru(total)}*`,
    account ? '' : null,
    account,
  ].filter((l) => l !== null);

  return (lang === 'ar' ? lines.map((l) => (l ? RLM + l : l)) : lines).join('\n');
}
