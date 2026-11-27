// رسالة الطلب في واتساب: مرتبة وواضحة، كل معلومة في سطر، بتنسيق واتساب (*عريض*).
// قواعد لتظهر الرسالة سليمة على الهاتف:
// - كل سطر عربي يبدأ بكلمة عربية (وعلامة RLM) حتى لا تنقلب الأسطر التي فيها أسماء لاتينية وأرقام
// - الأرقام بفاصلة عادية (2,300) بدل المسافة الضيقة التي تظهر مربعات في بعض الهواتف
// - خطوط فاصلة قصيرة لا تنكسر على شاشة الهاتف، وبدون مسافات في أول السطر
import { SHOP, PAYMENTS } from './config';

const L = {
  ar: {
    title: 'دار العطور أندلسي',
    order: 'طلب جديد رقم',
    newOrder: 'طلب جديد',
    products: 'تفاصيل الطلب',
    perfume: 'العطر',
    code: 'الكود',
    size: 'الحجم',
    qty: 'الكمية',
    price: 'السعر',
    bill: 'الفاتورة',
    subtotal: 'المجموع',
    promo: 'تخفيض عرض 28 نوفمبر',
    promoOn: 'سعر العرض',
    delivery: 'التوصيل',
    free: 'مجاني 🎁',
    pickup: 'الاستلام',
    pickupShop: 'من المحل',
    total: 'المبلغ المطلوب',
    customer: 'معلومات الزبون',
    name: 'الاسم',
    phone: 'الهاتف',
    address: 'العنوان',
    payment: 'طريقة الدفع',
    note: 'ملاحظة',
    thanks: 'شكراً لثقتكم بنا 🌹',
  },
  fr: {
    title: 'Dar Al Otour Andalousie',
    order: 'Nouvelle commande n°',
    newOrder: 'Nouvelle commande',
    products: 'Détail de la commande',
    perfume: 'Parfum',
    code: 'Code',
    size: 'Contenance',
    qty: 'Quantité',
    price: 'Prix',
    bill: 'Facture',
    subtotal: 'Sous-total',
    promo: 'Remise offre 28 novembre',
    promoOn: 'Prix promo',
    delivery: 'Livraison',
    free: 'Gratuite 🎁',
    pickup: 'Retrait',
    pickupShop: 'en boutique',
    total: 'Montant à payer',
    customer: 'Informations client',
    name: 'Nom',
    phone: 'Téléphone',
    address: 'Adresse',
    payment: 'Paiement',
    note: 'Remarque',
    thanks: 'Merci de votre confiance 🌹',
  },
};

const RLM = '‏';
const SEP = '┄┄┄┄┄┄┄┄┄┄';
const mru = (n) => `${Number(n || 0).toLocaleString('en-US')} ${SHOP.currency}`;

// items: سلة الزبون — promo: { item, price, value } أو null — total: المجموع النهائي
export function buildOrderMessage({ lang = 'ar', orderId, items, subtotal, promo, form, fee, total }) {
  const t = L[lang] || L.ar;
  const rtl = lang === 'ar';
  const pay = PAYMENTS.find((p) => p.id === form.payment)?.[lang] || form.payment;
  const row = (label, value) => `${label}: ${value}`;

  const products = items.flatMap((i, n) => [
    `*${n + 1}. ${row(t.perfume, i.name)}*`,
    row(t.code, i.code),
    i.size ? row(t.size, i.size) : null,
    row(t.qty, i.qty),
    row(t.price, i.qty > 1 ? `${mru(i.price)} × ${i.qty} = ${mru(i.price * i.qty)}` : mru(i.price)),
    '',
  ]);

  const lines = [
    `✨ *${t.title}* ✨`,
    `🛍️ ${orderId ? `${t.order} *${orderId}*` : `*${t.newOrder}*`}`,
    SEP,
    '',
    `📦 *${t.products}*`,
    '',
    ...products,
    SEP,
    `💰 *${t.bill}*`,
    row(t.subtotal, mru(subtotal)),
    promo ? `🇲🇷 ${row(t.promo, mru(promo.value))}` : null,
    promo ? row(t.promoOn, `${promo.item} = ${mru(promo.price)}`) : null,
    form.delivery ? `🚚 ${row(t.delivery, fee ? mru(fee) : t.free)}` : `🏪 ${row(t.pickup, t.pickupShop)}`,
    '',
    `✅ *${row(t.total, mru(total))}*`,
    SEP,
    `👤 *${t.customer}*`,
    row(t.name, form.customer_name.trim()),
    row(t.phone, form.phone.trim()),
    form.delivery ? row(t.address, form.address.trim()) : null,
    row(t.payment, pay),
    form.note.trim() ? row(t.note, form.note.trim()) : null,
    SEP,
    t.thanks,
  ].filter((l) => l !== null);

  // علامة RLM في أول كل سطر عربي: تجعل السطر يُعرض من اليمين حتى لو كان فيه اسم لاتيني أو رقم
  return (rtl ? lines.map((l) => (l ? RLM + l : l)) : lines).join('\n');
}
