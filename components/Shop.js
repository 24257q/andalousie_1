'use client';
import { useMemo } from 'react';
import { useLang, useUi, collectionUrl } from './Providers';
import { CATEGORIES, FAMILIES, newFirst } from '@/lib/config';
import ProductCard from './ProductCard';
import { PhotoOr } from './Bits';

// المكوّن الذي تُستعمل صورته لتمثيل كل عائلة
const FAMILY_PHOTO = { citrus: 'lemon', fresh: 'mint', fruity: 'strawberry', sweet: 'vanilla', floral: 'rose', musk: 'musk', oud: 'oud', woody: 'sandalwood', spicy: 'cinnamon', tobacco: 'tobacco' };

export function Families({ products }) {
  const { lang, t } = useLang();
  const ui = useUi();
  const list = FAMILIES.filter((f) => products.some((p) => p.family === f.id));
  if (!list.length) return null;
  return (
    <section className="section container">
      <h2 className="section-title">{t('familiesTitle')}</h2>
      <div className="families">
        {list.map((f) => (
          <a key={f.id} className="family" href={collectionUrl('all', f.id)}>
            <span className="family-tile" style={{ background: f.color }}>
              {/* صورة العائلة إن وُجدت، وإلا صورة المكوّن الممثل لها، وإلا الرمز */}
              <PhotoOr
                src={f.img || `/families/${f.id}.webp`}
                alt={f[lang]}
                fallback={<PhotoOr src={`/notes/${FAMILY_PHOTO[f.id]}.webp`} alt={f[lang]} fallback={<span className="family-emoji">{f.e}</span>} />}
              />
            </span>
            <span className="family-name">{f[lang]}</span>
            <span className="family-count">{products.filter((p) => p.family === f.id).length} {t('productsWord')}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

export function Products({ products }) {
  const { lang, t } = useLang();
  const ui = useUi();
  const tabs = [{ id: 'new', label: t('newArrivals') }, ...ui.cats.map((c) => ({ id: c.id, label: c[lang] }))];

  const list = useMemo(() => {
    let l = products;
    if (ui.family) l = l.filter((p) => p.family === ui.family);
    else if (ui.cat !== 'new' && ui.cat !== 'all') l = l.filter((p) => p.category === ui.cat);
    const order = (p) => CATEGORIES.findIndex((c) => c.id === p.category);
    // ترتيب: الأحدث أولاً، ثم حسب الفئة (رجالي، نسائي، للجنسين، المنزل، السيارة)، ثم الكود
    l = [...l].sort((a, b) =>
      newFirst(a, b) ||
      (ui.cat === 'new' && !ui.family
        ? String(b.created_at).localeCompare(String(a.created_at)) || order(a) - order(b) || a.code.localeCompare(b.code, undefined, { numeric: true })
        : order(a) - order(b) || a.code.localeCompare(b.code, undefined, { numeric: true }))
    );
    if (ui.cat === 'new' && !ui.family) l = l.slice(0, 12);
    return l;
  }, [products, ui.cat, ui.family]);

  const fam = FAMILIES.find((f) => f.id === ui.family);

  return (
    <section id="products" className="section container">
      <h2 className="section-title">{t('productsTitle')}</h2>
      <div className="tabs">
        {tabs.map((tb) => (
          <button key={tb.id} className={!ui.family && ui.cat === tb.id ? 'tab on' : 'tab'} onClick={() => { ui.setFamily(null); ui.setCat(tb.id); }}>
            {tb.label}
          </button>
        ))}
      </div>
      {fam && (
        <p className="filter-note">
          {t('family')}: <strong>{fam[lang]}</strong>
          <button className="link-btn" onClick={() => { ui.setFamily(null); ui.setCat('new'); }}>{t('clearFilter')}</button>
        </p>
      )}
      {list.length === 0 && <p className="muted center">{t('noResults')}</p>}
      <div className="pgrid">
        {list.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
      <div className="center" style={{ marginTop: 30 }}>
        <a className="btn-outline-dark" href={collectionUrl(ui.cat === 'new' ? 'all' : ui.cat, ui.family)}>{t('allProducts')}</a>
      </div>
    </section>
  );
}

export function BestSellers({ products, bestIds }) {
  const { t } = useLang();
  const list = bestIds.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  if (list.length < 4) return null; // يظهر القسم تلقائياً بعد تسجيل بعض المبيعات
  return (
    <section className="section container">
      <h2 className="section-title">{t('bestSellers')}</h2>
      <p className="section-sub">{t('bestSellersSub')}</p>
      <div className="pgrid">
        {list.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
    </section>
  );
}
