// أدوات مشتركة للمنتج: الأحجام والأسعار، والوصف التلقائي
import { parseNotes } from './ingredients';
import { catLabel, famLabel } from './config';

// الأحجام: عمود sizes بصيغة JSON مثل [{"s":"30ml","p":500,"c":200},{"s":"50ml","p":800,"c":350}]
// إذا كان فارغاً → حجم واحد من الأعمدة size / price / cost
export function sizesOf(p) {
  try {
    const list = JSON.parse(p.sizes || '[]');
    if (Array.isArray(list) && list.length) {
      return list
        .map((x) => ({ s: String(x.s || '').trim(), p: Math.max(0, Number(x.p) || 0), c: Math.max(0, Number(x.c) || 0) }))
        .filter((x) => x.s && x.p > 0);
    }
  } catch {}
  return [{ s: p.size || '', p: Number(p.price) || 0, c: Number(p.cost) || 0 }];
}

export function priceRange(p) {
  const prices = sizesOf(p).map((x) => x.p);
  return [Math.min(...prices), Math.max(...prices)];
}

export const notesOf = (p) => ({
  top: parseNotes(p.notes_top),
  heart: parseNotes(p.notes_heart),
  base: parseNotes(p.notes_base),
});

const list = (arr, lang) => {
  const names = arr.map((n) => n[lang]);
  if (names.length <= 1) return names.join('');
  const and = lang === 'ar' ? ' و' : ' et ';
  return names.slice(0, -1).join(lang === 'ar' ? '، ' : ', ') + and + names.at(-1);
};

const CHARACTER = {
  ar: { citrus: 'حمضي منعش', fresh: 'منعش', fruity: 'فاكهي', sweet: 'دافئ حلو', floral: 'زهري', musk: 'مسكي ناعم', oud: 'شرقي عودي', woody: 'خشبي', spicy: 'حار شرقي', tobacco: 'تبغي دافئ' },
  fr: { citrus: 'hespéridé et frais', fresh: 'frais', fruity: 'fruité', sweet: 'chaud et gourmand', floral: 'floral', musk: 'musqué et doux', oud: 'oriental boisé', woody: 'boisé', spicy: 'épicé oriental', tobacco: 'tabac chaleureux' },
};
const SEASON = {
  ar: { citrus: 'مثالي للنهار والأجواء الحارة', fresh: 'مثالي للنهار والأجواء الحارة', fruity: 'مناسب للاستعمال اليومي والطلعات', floral: 'مناسب للاستعمال اليومي والمناسبات', musk: 'مناسب لكل الأوقات', sweet: 'مثالي للمساء والأجواء المعتدلة والباردة', oud: 'مثالي للمناسبات والمساء', woody: 'مناسب للعمل والمناسبات', spicy: 'مثالي للمساء والأجواء الباردة', tobacco: 'مثالي للمساء والأجواء الباردة' },
  fr: { citrus: 'idéal en journée et par temps chaud', fresh: 'idéal en journée et par temps chaud', fruity: 'parfait au quotidien', floral: 'parfait au quotidien et pour les occasions', musk: 'adapté à tout moment', sweet: 'idéal le soir et par temps frais', oud: 'idéal pour les soirées et les occasions', woody: 'adapté au bureau et aux occasions', spicy: 'idéal le soir et par temps frais', tobacco: 'idéal le soir et par temps frais' },
};

// وصف تلقائي مبني على المكونات والعائلة (يُستعمل إذا لم تكتب وصفاً طويلاً)
export function describe(p, lang = 'ar') {
  const n = notesOf(p);
  const fam = p.family || 'fresh';
  const char = CHARACTER[lang][fam] || CHARACTER[lang].fresh;
  const isPerfume = ['men', 'women', 'unisex'].includes(p.category);
  const gender = { men: lang === 'ar' ? 'رجالي' : 'masculin', women: lang === 'ar' ? 'نسائي' : 'féminin', unisex: lang === 'ar' ? 'للجنسين' : 'mixte' }[p.category];

  let text;
  if (lang === 'ar') {
    text = p.brand
      ? `عطر ${p.name} المستوحى من ${p.brand} هو عطر ${gender || ''} بطابع ${char}.`
      : `${p.name} من دار العطور أندلسي ${isPerfume ? `عطر ${gender} بطابع ${char}` : `منتج ${catLabel(p.category, 'ar')} برائحة ${char}`}.`;
    if (n.top.length) text += ` يبدأ بنفحات ${list(n.top, 'ar')}،`;
    if (n.heart.length) text += ` ثم يتطور إلى قلب من ${list(n.heart, 'ar')}،`;
    if (n.base.length) text += ` ويستقر على قاعدة من ${list(n.base, 'ar')}، مما يمنحه ثباتاً وفوحاناً مميزاً.`;
  } else {
    text = p.brand
      ? `${p.name}, inspiré de ${p.brand}, est un parfum ${gender || ''} au caractère ${char}.`
      : `${p.name} by Andalousie : ${isPerfume ? `un parfum ${gender} au caractère ${char}` : `${catLabel(p.category, 'fr').toLowerCase()} au caractère ${char}`}.`;
    if (n.top.length) text += ` Il s’ouvre sur ${list(n.top, 'fr').toLowerCase()},`;
    if (n.heart.length) text += ` évolue vers un cœur de ${list(n.heart, 'fr').toLowerCase()},`;
    if (n.base.length) text += ` puis se pose sur un fond de ${list(n.base, 'fr').toLowerCase()} pour une belle tenue.`;
  }

  const features = isPerfume
    ? lang === 'ar'
      ? [`عطر ${gender} بطابع ${char}`, SEASON.ar[fam], 'ثبات قوي يدوم لساعات طويلة', 'فوحان واضح يمنح حضوراً مميزاً', `من عائلة ${famLabel(fam, 'ar') || 'العطور'}`]
      : [`Parfum ${gender} au caractère ${char}`, SEASON.fr[fam], 'Tenue longue durée', 'Sillage marqué et élégant', `Famille : ${famLabel(fam, 'fr')}`]
    : lang === 'ar'
      ? ['رائحة تدوم طويلاً', 'مناسب للبيت والمكتب والمفروشات', 'سهل الاستعمال']
      : ['Senteur longue durée', 'Pour la maison, le bureau et les tissus', 'Facile à utiliser'];

  const custom = lang === 'ar' ? p.description_ar : p.description_fr;
  return { intro: custom || '', text, features: features.filter(Boolean) };
}
