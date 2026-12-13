// رسائل الطلب في واتساب: نص بسيط ومرتب، بلا رموز تعبيرية ولا علامات خفية
// حتى تصل كما هي على كل الهواتف
import { SHOP, payLabel } from './config';

const L = {
  ar: {
    hello: 'السلام عليكم،',
    intro: (shop) => `أرغب في تأكيد طلبي من ${shop}.`,
    quickIntro: (shop) => `أرغب في طلب هذا العطر من ${shop}:`,
    order: 'طلب رقم', newOrder: 'طلب جديد',
    qty: 'الكمية', price: 'السعر',
    subtotal: 'المجموع الفرعي', promo: 'خصم العرض', delivery: 'التوصيل', free: 'مجاني', total: 'الإجمالي',
    name: 'الاسم', phone: 'الهاتف',
    receive: 'الاستلام', pickup: 'من المحل', deliverTo: 'توصيل إلى',
    payment: 'الدفع', note: 'ملاحظة', account: 'رقم الحساب',
    thanks: 'شكراً لكم، في انتظار تأكيد الطلب.',
    quickThanks: 'هل هو متوفر؟ وشكراً.',
  },
  fr: {
    hello: 'Bonjour,',
    intro: (shop) => `Je souhaite confirmer ma commande chez ${shop}.`,
    quickIntro: (shop) => `Je souhaite commander ce parfum chez ${shop} :`,
    order: 'Commande n°', newOrder: 'Nouvelle commande',
    qty: 'Quantité', price: 'Prix',
    subtotal: 'Sous-total', promo: 'Remise promo', delivery: 'Livraison', free: 'Gratuite', total: 'Total',
    name: 'Nom', phone: 'Téléphone',
    receive: 'Réception', pickup: 'Retrait en boutique', deliverTo: 'Livraison à',
    payment: 'Paiement', note: 'Note', account: 'Compte',
    thanks: "Merci, j'attends la confirmation de la commande.",
    quickThanks: 'Est-il disponible ? Merci.',
  },
};

const mru = (n) => `${Number(n || 0).toLocaleString('en-US')} ${SHOP.currency}`;
const shopName = (lang) => (lang === 'ar' ? SHOP.nameAr : SHOP.nameFr);
const join = (lines) => lines.filter((l) => l !== null).join('\n');

export function buildOrderMessage({ lang = 'ar', orderId, items, subtotal, promo, form, fee = 0, total }) {
  const t = L[lang] || L.ar;
  const promoCode = promo ? String(promo.item).split(' ')[0] : null;
  let promoUsed = false;

  const products = items.map((i, n) => {
    let price = i.price * i.qty;
    // العطر الذي أخذ سعر العرض: قطعة واحدة بسعر العرض والباقي بالسعر العادي
    if (!promoUsed && i.code === promoCode) {
      price = promo.price + i.price * (i.qty - 1);
      promoUsed = true;
    }
    return `${n + 1}) ${i.code} ${i.name}${i.size ? ` (${i.size})` : ''} × ${i.qty}: ${mru(price)}`;
  });

  const sub = subtotal ?? items.reduce((s, i) => s + i.price * i.qty, 0);
  const paid = form.payment && form.payment !== 'cash';
  const account = paid && SHOP.bankAccount?.number
    ? `${t.account}: ${SHOP.bankAccount.number}${SHOP.bankAccount.label ? ` (${SHOP.bankAccount.label})` : ''}`
    : null;
  const note = form.note?.trim();

  return join([
    t.hello,
    t.intro(shopName(lang)),
    '',
    `*${orderId ? `${t.order} ${orderId}` : t.newOrder}*`,
    '',
    ...products,
    '',
    `${t.subtotal}: ${mru(sub)}`,
    promo?.value > 0 ? `${t.promo}: -${mru(promo.value)}` : null,
    `${t.delivery}: ${fee ? mru(fee) : t.free}`,
    `*${t.total}: ${mru(total)}*`,
    '',
    `${t.name}: ${form.customer_name.trim()}`,
    `${t.phone}: ${form.phone.trim()}`,
    `${t.receive}: ${form.delivery && form.address.trim() ? `${t.deliverTo} ${form.address.trim()}` : t.pickup}`,
    `${t.payment}: ${payLabel(form.payment || 'cash', lang)}`,
    account,
    note ? `${t.note}: ${note}` : null,
    '',
    t.thanks,
  ]);
}

// رسالة زر «اطلب الآن» في صفحة العطر والعرض السريع
export function buildQuickMessage({ lang = 'ar', product, size, qty }) {
  const t = L[lang] || L.ar;
  return join([
    t.hello,
    t.quickIntro(shopName(lang)),
    '',
    `${product.code} ${product.name}${size?.s ? ` (${size.s})` : ''}`,
    `${t.qty}: ${qty}`,
    `${t.price}: ${mru(size.p * qty)}`,
    '',
    t.quickThanks,
  ]);
}
