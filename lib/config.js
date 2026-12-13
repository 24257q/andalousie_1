// ===============================================
//  إعدادات المحل — عدّل هنا بسهولة
//  Paramètres de la boutique
// ===============================================

export const SHOP = {
  nameAr: 'دار العطور أندلسي',
  nameFr: 'Dar Al Otour Andalousie',
  // رقم الواتساب بالصيغة الدولية بدون + ولا مسافات (222 ثم الرقم)
  // يمكن تغييره أيضاً من متغير البيئة NEXT_PUBLIC_WHATSAPP
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || '22236890809',
  // رقم واتساب الأعمال: للتواصل مع الزبائن (زر «تواصل معنا» في أسفل الموقع وشريط الهاتف)
  whatsappBusiness: '22232153926',
  deliveryFee: 0, // التوصيل مجاني
  // رقم حساب المحل: يظهر في آخر رسالة الطلب في واتساب (اتركه فارغاً لإخفائه)
  bankAccount: { label: 'Bankily / Sedad / Masrvi', number: '36890809' },
  currency: 'MRU',
  addressAr: 'نواكشوط، موريتانيا',
  addressFr: 'Nouakchott, Mauritanie',
};

export const CATEGORIES = [
  { id: 'men', prefix: 'M', ar: 'رجالي', fr: 'Homme' },
  { id: 'women', prefix: 'F', ar: 'نسائي', fr: 'Femme' },
  { id: 'unisex', prefix: 'U', ar: 'للجنسين', fr: 'Unisexe' },
  { id: 'home', prefix: 'H', ar: 'عطور المنزل', fr: 'Parfums d’intérieur' },
  { id: 'car', prefix: 'C', ar: 'عطور السيارة', fr: 'Parfums voiture' },
];

// العائلات العطرية (تظهر كدوائر في الصفحة الرئيسية — تظهر فقط العائلات التي فيها منتجات)
// لإضافة صورة حقيقية: ضعها في public/families/ وأضف img: '/families/oud.jpg'
export const FAMILIES = [
  { id: 'citrus', ar: 'حمضيات', fr: 'Agrumes', color: '#f3e3a6', e: '🍋' },
  { id: 'fresh', ar: 'منعشة', fr: 'Frais', color: '#cfe3ea', e: '🌊' },
  { id: 'fruity', ar: 'فاكهية', fr: 'Fruité', color: '#f2cfc4', e: '🍓' },
  { id: 'sweet', ar: 'حلوة', fr: 'Gourmand', color: '#ecd9c2', e: '🍯' },
  { id: 'floral', ar: 'زهرية', fr: 'Floral', color: '#f0d3dc', e: '🌸' },
  { id: 'musk', ar: 'مسكية', fr: 'Musqué', color: '#e9e4df', e: '☁️' },
  { id: 'oud', ar: 'العود', fr: 'Oud', color: '#c9b39a', e: '🪵' },
  { id: 'woody', ar: 'خشبية', fr: 'Boisé', color: '#d5c7b3', e: '🌲' },
  { id: 'spicy', ar: 'حارة', fr: 'Épicé', color: '#e6c2a8', e: '🌶️' },
  { id: 'tobacco', ar: 'التبغ', fr: 'Tabac', color: '#c8b8a6', e: '🍂' },
];

// البانر الرئيسي
// image: صورة عريضة 16:9 (القنينة على اليسار، واليمين فارغ للنص)
// art: صورة طولية تظهر بجانب النص (مثل إعلاناتك)
// dark: true إذا كانت الخلفية داكنة (النص يصبح أبيض)
// goTo: الفئة التي يفتحها زر البانر
export const HERO_SLIDES = [
  { image: '/products/hero-brand.webp', bg: '#0a0806', dark: true, goTo: 'new' },
  { image: '/products/hero-golden-tower.webp', bg: '#0a0806', dark: true, goTo: 'men' },
  { image: '/products/hero-femme.webp', bg: '#3d0f4f', dark: true, goTo: 'women' },
];

// شعار المحل: ضع ملف الشعار في public/logo.png واكتب '/logo.png'
export const LOGO = '/logo.png';

export const PAYMENTS = [
  { id: 'cash', ar: 'نقداً عند الاستلام', fr: 'Espèces à la livraison' },
  { id: 'bankily', ar: 'بنكيلي', fr: 'Bankily' },
  { id: 'sedad', ar: 'السداد', fr: 'Sedad' },
  { id: 'masrvi', ar: 'مصرفي', fr: 'Masrvi' },
  { id: 'other', ar: 'تطبيق آخر', fr: 'Autre application' },
];

export const STATUSES = [
  { id: 'new', ar: 'جديد' },
  { id: 'confirmed', ar: 'مؤكد' },
  { id: 'delivered', ar: 'تم التسليم' },
  { id: 'cancelled', ar: 'ملغى' },
];

// برنامج الولاء: كل 10 عطور يشتريها الزبون = عطر مجاني
// categories: الفئات التي تُحسب (عطور المنزل والسيارة لا تُحسب)
export const LOYALTY = { every: 10, categories: ['men', 'women', 'unisex'] };

// عرض عيد الاستقلال (28 نوفمبر): أول الطلبات من الموقع تحصل على عطر بسعر خاص
// - 20 طلباً من الموقع: عطر بـ 800 MRU
//   (كان هناك أيضاً عرض 300 MRU لأول 3 طلبات — انتهى، وطلباته لا تُحسب ضمن الـ 20)
// - عطر واحد فقط بسعر العرض في كل طلب، ومرة واحدة لكل رقم هاتف
// - الطلبات الملغاة لا تُحسب (يعود مكانها لزبون آخر)
// لإيقاف العرض: active: false — ولتحديد تاريخ نهاية: endsAt: '2026-11-30'
export const PROMO = {
  active: true,
  endsAt: '2026-11-29', // آخر يوم للعرض (ينتهي منتصف ليل 29 نوفمبر بتوقيت نواكشوط)
  tiers: [{ upTo: 20, price: 800 }],
  categories: ['men', 'women', 'unisex'],
};

// used = عدد الطلبات التي أخذت العرض → السعر الحالي للعرض (أو null إذا انتهى)
export function promoState(used = 0, now = new Date()) {
  const total = PROMO.tiers.at(-1).upTo;
  const ended = !PROMO.active || (PROMO.endsAt && now > new Date(`${PROMO.endsAt}T23:59:59Z`));
  const tier = ended ? null : PROMO.tiers.find((t) => used < t.upTo);
  return {
    active: Boolean(tier),
    used,
    total,
    left: tier ? total - used : 0,
    price: tier?.price ?? null,
    tierLeft: tier ? tier.upTo - used : 0, // كم مكاناً بقي بهذا السعر
  };
}

// أغلى عطر مؤهل في السلة (هو الذي يأخذ سعر العرض)
export function promoPick(items, price) {
  if (!price) return null;
  const ok = items.filter((i) => PROMO.categories.includes(i.category) && i.price > price);
  return ok.sort((a, b) => b.price - a.price)[0] || null;
}

// العطور الجديدة: تظهر أولاً في القوائم وعليها شارة "جديد"
// لإزالة الشارة لاحقاً: احذف الكود من هذه القائمة
export const NEW_CODES = ['M101', 'M102', 'M103', 'M104', 'M105', 'M106', 'M107'];
export const isNewProduct = (p) => NEW_CODES.includes(p?.code);
// للترتيب: الجديد قبل القديم، وبين الجديد حسب الترتيب في القائمة
export const newFirst = (a, b) => {
  const ia = NEW_CODES.indexOf(a.code), ib = NEW_CODES.indexOf(b.code);
  if (ia === -1 && ib === -1) return 0;
  if (ia === -1) return 1;
  if (ib === -1) return -1;
  return ia - ib;
};

// السعر قبل التخفيض: يظهر مشطوباً بجانب السعر الحالي مع نسبة التخفيض
// - العطور الجديدة (NEW_CODES): كان سعرها 1500 MRU (15,000 أوقية قديمة)
// - باقي العطور: كان سعرها 1200 MRU (12,000 أوقية قديمة)
// يظهر فقط إذا كان السعر القديم أكبر من السعر الحالي. لإيقافه: active: false
export const SALE = { active: true, newWas: 1500, oldWas: 1200, categories: ['men', 'women', 'unisex'] };
export const wasOf = (p) =>
  SALE.active && p && SALE.categories.includes(p.category) ? (NEW_CODES.includes(p.code) ? SALE.newWas : SALE.oldWas) : 0;
export const salePercent = (was, price) => (was > price ? Math.round(((was - price) / was) * 100) : 0);

// توحيد رقم الهاتف: أرقام فقط، و 8 أرقام موريتانية ← 222 + الرقم
export function normPhone(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.length === 8) d = `222${d}`;
  return d;
}

// الحالات التي تُحسب في التقارير والأرباح
export const COUNTED_STATUSES = ['confirmed', 'delivered'];

export const catLabel = (id, lang = 'ar') => CATEGORIES.find((c) => c.id === id)?.[lang] || id;
export const famLabel = (id, lang = 'ar') => FAMILIES.find((f) => f.id === id)?.[lang] || '';
export const payLabel =(id, lang = 'ar') => PAYMENTS.find((p) => p.id === id)?.[lang] || id;
export const statusLabel = (id) => STATUSES.find((s) => s.id === id)?.ar || id;
export const money = (n) => `${Number(n || 0).toLocaleString('fr-FR')} ${SHOP.currency}`;
