// رسالة الطلب في واتساب: مرتبة، كل معلومة في سطر، بتنسيق واتساب (*عريض* و _مائل_)
import { SHOP, PAYMENTS, money } from './config';

const L = {
  ar: {
    order: 'طلب رقم',
    newOrder: 'طلب جديد',
    products: 'المنتجات',
    size: 'الحجم',
    qty: 'الكمية',
    bill: 'الحساب',
    subtotal: 'المجموع الفرعي',
    promo: 'عرض 28 نوفمبر',
    promoAt: 'بـ',
    discount: 'التخفيض',
    delivery: 'التوصيل',
    free: 'مجاني',
    total: 'المجموع',
    customer: 'معلومات الزبون',
    name: 'الاسم',
    phone: 'الهاتف',
    address: 'العنوان',
    pickup: 'الاستلام',
    pickupShop: 'من المحل',
    payment: 'الدفع',
    note: 'ملاحظة',
    thanks: 'شكراً لاختياركم',
  },
  fr: {
    order: 'Commande',
    newOrder: 'Nouvelle commande',
    products: 'Produits',
    size: 'Contenance',
    qty: 'Quantité',
    bill: 'Récapitulatif',
    subtotal: 'Sous-total',
    promo: 'Offre 28 novembre',
    promoAt: 'à',
    discount: 'Remise',
    delivery: 'Livraison',
    free: 'Gratuite',
    total: 'Total',
    customer: 'Client',
    name: 'Nom',
    phone: 'Téléphone',
    address: 'Adresse',
    pickup: 'Retrait',
    pickupShop: 'en boutique',
    payment: 'Paiement',
    note: 'Remarque',
    thanks: 'Merci d’avoir choisi',
  },
};

const LINE = '━━━━━━━━━━━━━━━';
const NUM = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];
const num = (i) => NUM[i] || `${i + 1}.`;

// items: سلة الزبون — promo: { item, price, value } أو null — total: المجموع النهائي
export function buildOrderMessage({ lang = 'ar', orderId, items, subtotal, promo, form, fee, total }) {
  const t = L[lang] || L.ar;
  const shop = lang === 'ar' ? SHOP.nameAr : SHOP.nameFr;
  const pay = PAYMENTS.find((p) => p.id === form.payment)?.[lang] || form.payment;

  const products = items.flatMap((i, n) => [
    `${num(n)} *${i.code}* — ${i.name}`,
    i.size ? `      ${t.size}: ${i.size}` : null,
    `      ${t.qty}: ${i.qty} × ${money(i.price)} = *${money(i.price * i.qty)}*`,
  ]);

  const lines = [
    `✨ *${shop}* ✨`,
    LINE,
    `🛍️ *${orderId ? `${t.order} #${orderId}` : t.newOrder}*`,
    '',
    `🧴 *${t.products}:*`,
    ...products,
    '',
    LINE,
    `💰 *${t.bill}:*`,
    `▫️ ${t.subtotal}: ${money(subtotal)}`,
    promo ? `🇲🇷 ${t.promo}: ${promo.item} ${t.promoAt} ${money(promo.price)}` : null,
    promo ? `      ${t.discount}: −${money(promo.value)}` : null,
    form.delivery ? `🚚 ${t.delivery}: ${fee ? money(fee) : t.free}` : `🏪 ${t.pickup}: ${t.pickupShop}`,
    `✅ *${t.total}: ${money(total)}*`,
    '',
    LINE,
    `👤 *${t.customer}:*`,
    `▫️ ${t.name}: ${form.customer_name.trim()}`,
    `📞 ${t.phone}: ${form.phone.trim()}`,
    form.delivery ? `📍 ${t.address}: ${form.address.trim()}` : null,
    `💳 ${t.payment}: ${pay}`,
    form.note.trim() ? `📝 ${t.note}: ${form.note.trim()}` : null,
    LINE,
    `${t.thanks} ${shop} 🌹`,
  ];
  return lines.filter((l) => l !== null).join('\n');
}
