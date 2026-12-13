// رسائل الطلب في واتساب: مرتبة على طريقة رسائل الطلب المعروفة
// تحية، رقم الطلب، المنتجات، الحساب، بيانات الزبون، طريقة الدفع، ثم خاتمة مهذبة
import { SHOP, payLabel } from './config';

const L = {
  ar: {
    hello: 'السلام عليكم ورحمة الله 👋',
    intro: (shop) => `أود تأكيد الطلب التالي من *${shop}*:`,
    quickIntro: (shop) => `أود طلب العطر التالي من *${shop}*:`,
    order: 'طلب رقم', newOrder: 'طلب جديد',
    items: 'المنتجات', qty: 'الكمية',
    subtotal: 'المجموع الفرعي', promo: 'خصم العرض', delivery: 'التوصيل', free: 'مجاني', total: 'الإجمالي',
    customer: 'بيانات الزبون', name: 'الاسم', phone: 'الهاتف',
    receive: 'الاستلام', pickup: 'من المحل', deliverTo: 'توصيل إلى',
    payment: 'الدفع', note: 'ملاحظة', account: 'رقم الحساب للدفع',
    thanks: 'شكراً لكم، في انتظار تأكيد الطلب 🙏',
    quickThanks: 'هل هو متوفر؟ شكراً لكم 🙏',
  },
  fr: {
    hello: 'Bonjour 👋',
    intro: (shop) => `Je souhaite confirmer la commande suivante chez *${shop}* :`,
    quickIntro: (shop) => `Je souhaite commander le parfum suivant chez *${shop}* :`,
    order: 'Commande n°', newOrder: 'Nouvelle commande',
    items: 'Articles', qty: 'Quantité',
    subtotal: 'Sous-total', promo: 'Remise promo', delivery: 'Livraison', free: 'Gratuite', total: 'Total',
    customer: 'Client', name: 'Nom', phone: 'Téléphone',
    receive: 'Réception', pickup: 'Retrait en boutique', deliverTo: 'Livraison à',
    payment: 'Paiement', note: 'Note', account: 'Compte pour le paiement',
    thanks: "Merci, j'attends la confirmation de la commande 🙏",
    quickThanks: 'Est-il disponible ? Merci 🙏',
  },
};

const RLM = '‏'; // يجعل السطر العربي يُعرض من اليمين حتى مع الأسماء اللاتينية
const SEP = '━━━━━━━━━━';
const mru = (n) => `${Number(n || 0).toLocaleString('en-US')} ${SHOP.currency}`;
const shopName = (lang) => (lang === 'ar' ? SHOP.nameAr : SHOP.nameFr);
const finish = (lang, lines) =>
  (lang === 'ar' ? lines.map((l) => (l ? RLM + l : l)) : lines).join('\n');

export function buildOrderMessage({ lang = 'ar', orderId, items, subtotal, promo, form, fee = 0, total }) {
  const t = L[lang] || L.ar;
  const promoCode = promo ? String(promo.item).split(' ')[0] : null;
  let promoUsed = false;

  const products = items.flatMap((i, n) => {
    let price = i.price * i.qty;
    // العطر الذي أخذ سعر العرض: قطعة واحدة بسعر العرض والباقي بالسعر العادي
    if (!promoUsed && i.code === promoCode) {
      price = promo.price + i.price * (i.qty - 1);
      promoUsed = true;
    }
    return [
      `${n + 1}. ${i.code} ${i.name}${i.size ? ` (${i.size})` : ''}`,
      `   ${t.qty}: ${i.qty} × ${mru(i.price)} = ${mru(price)}`,
    ];
  });

  const sub = subtotal ?? items.reduce((s, i) => s + i.price * i.qty, 0);
  const paid = form.payment && form.payment !== 'cash';
  const account = paid && SHOP.bankAccount?.number
    ? `💳 ${t.account}${SHOP.bankAccount.label ? ` (${SHOP.bankAccount.label})` : ''}: ${SHOP.bankAccount.number}`
    : null;
  const note = form.note?.trim();

  const lines = [
    t.hello,
    t.intro(shopName(lang)),
    '',
    `🧾 *${orderId ? `${t.order} #${orderId}` : t.newOrder}*`,
    SEP,
    `🛍️ *${t.items}*`,
    ...products,
    SEP,
    `${t.subtotal}: ${mru(sub)}`,
    promo?.value > 0 ? `${t.promo}: −${mru(promo.value)}` : null,
    `${t.delivery}: ${fee ? mru(fee) : t.free}`,
    `*${t.total}: ${mru(total)}*`,
    '',
    `👤 *${t.customer}*`,
    `${t.name}: ${form.customer_name.trim()}`,
    `${t.phone}: ${form.phone.trim()}`,
    `${t.receive}: ${form.delivery && form.address.trim() ? `${t.deliverTo} ${form.address.trim()}` : t.pickup}`,
    `${t.payment}: ${payLabel(form.payment || 'cash', lang)}`,
    note ? `${t.note}: ${note}` : null,
    account ? '' : null,
    account,
    '',
    t.thanks,
  ].filter((l) => l !== null);

  return finish(lang, lines);
}

// رسالة زر «اطلب الآن» في صفحة العطر والعرض السريع
export function buildQuickMessage({ lang = 'ar', product, size, qty }) {
  const t = L[lang] || L.ar;
  const lines = [
    t.hello,
    t.quickIntro(shopName(lang)),
    '',
    `🛍️ ${product.code} ${product.name}${size?.s ? ` (${size.s})` : ''}`,
    `${t.qty}: ${qty} × ${mru(size.p)}`,
    `*${t.total}: ${mru(size.p * qty)}*`,
    '',
    t.quickThanks,
  ];
  return finish(lang, lines);
}
