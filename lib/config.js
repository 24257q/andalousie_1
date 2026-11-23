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
  deliveryFee: 100, // سعر التوصيل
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
