'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLang, collectionUrl } from './Providers';
import { CATEGORIES, FAMILIES, newFirst } from '@/lib/config';
import { priceRange } from '@/lib/product';
import ProductCard from './ProductCard';

export default function Collection({ products, cat, family }) {
  const { lang, t } = useLang();
  const router = useRouter();
  const [sort, setSort] = useState('default');
  const [cols, setCols] = useState(4);
  const category = CATEGORIES.find((c) => c.id === cat);
  const inCat = products.filter((p) => cat === 'all' || p.category === cat);
  const fams = FAMILIES.filter((f) => inCat.some((p) => p.family === f.id));

  const list = useMemo(() => {
    let l = inCat.filter((p) => !family || p.family === family);
    const order = (p) => CATEGORIES.findIndex((c) => c.id === p.category);
    const by = {
      default: (a, b) => newFirst(a, b) || order(a) - order(b) || a.code.localeCompare(b.code, undefined, { numeric: true }),
      priceAsc: (a, b) => priceRange(a)[0] - priceRange(b)[0],
      priceDesc: (a, b) => priceRange(b)[0] - priceRange(a)[0],
      nameAsc: (a, b) => a.name.localeCompare(b.name),
      newest: (a, b) => String(b.created_at).localeCompare(String(a.created_at)) || b.id - a.id,
    };
    return [...l].sort(by[sort]);
  }, [inCat, family, sort]);

  const title = category ? category[lang] : t('allProducts');
  const fam = FAMILIES.find((f) => f.id === family);

  return (
    <>
      <section className="coll-banner">
        <div className="container">
          <nav className="breadcrumbs light"><a href="/">{t('home')}</a><span>/</span><span className="current">{title}</span></nav>
          <h1>{title}{fam ? ` — ${fam[lang]}` : ''}</h1>
          <p>{cat === 'all' ? t('collectionAllSub') : `${list.length} ${t('productsWord')}`}</p>
        </div>
      </section>

      <section className="container coll">
        <div className="coll-cats">
          <a href={collectionUrl('all', family)} className={cat === 'all' ? 'tab on' : 'tab'}>{t('allProducts')}</a>
          {CATEGORIES.filter((c) => products.some((p) => p.category === c.id)).map((c) => (
            <a key={c.id} href={collectionUrl(c.id, family)} className={cat === c.id ? 'tab on' : 'tab'}>{c[lang]}</a>
          ))}
        </div>

        <div className="coll-toolbar">
          <div className="fam-chips">
            <button className={!family ? 'chip on' : 'chip'} onClick={() => router.push(collectionUrl(cat))}>{t('allFamilies')}</button>
            {fams.map((f) => (
              <button key={f.id} className={family === f.id ? 'chip on' : 'chip'} onClick={() => router.push(collectionUrl(cat, f.id))}>{f[lang]}</button>
            ))}
          </div>
          <div className="coll-right">
            <span className="muted">{list.length} {t('productsWord')}</span>
            <div className="col-switch only-desktop">
              {[2, 3, 4].map((n) => (
                <button key={n} className={cols === n ? 'on' : ''} onClick={() => setCols(n)} aria-label={`${n}`}>
                  {Array.from({ length: n }).map((_, i) => <i key={i} />)}
                </button>
              ))}
            </div>
            <label className="sort">
              <span>{t('sortBy')}</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                {['default', 'priceAsc', 'priceDesc', 'nameAsc', 'newest'].map((s) => <option key={s} value={s}>{t(s === 'default' ? 'sortDefault' : s)}</option>)}
              </select>
            </label>
          </div>
        </div>

        {list.length === 0 && <p className="muted center pad">{t('noResults')}</p>}
        <div className={`pgrid cols-${cols}`}>{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>
    </>
  );
}
