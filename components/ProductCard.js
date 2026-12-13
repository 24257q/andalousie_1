'use client';
import { useLang, useCart, useUi } from './Providers';
import { catLabel, isNewProduct, wasOf } from '@/lib/config';
import { sizesOf } from '@/lib/product';
import Bottle from './Bottle';
import { isOut } from '@/lib/stockView';
import { Stars, PriceRange, SaleTag } from './Bits';
import { IconEye, IconBag } from './Icons';

export default function ProductCard({ p }) {
  const { lang, t } = useLang();
  const cart = useCart();
  const ui = useUi();
  const url = `/p/${p.code.toLowerCase()}`;
  const sizes = sizesOf(p);
  const hover = String(p.gallery || '').split(/\s+/).find(Boolean); // صورة ثانية تظهر عند المرور
  return (
    <article className="pcard">
      <div className="pcard-media">
        <a href={url} className={hover ? 'pcard-imgs has-hover' : 'pcard-imgs'} aria-label={p.name}>
          <Bottle product={p} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {hover && <img src={hover} alt="" className="pcard-hover" loading="lazy" />}
        </a>
        <span className="pcard-code">{p.code}</span>
        {isOut(p) && <span className="pcard-out">{t('outOfStock')}</span>}
        {isNewProduct(p) && <span className="pcard-new">{t('newBadge')}</span>}
        {sizes.length === 1 && <SaleTag was={wasOf(p)} price={sizes[0].p} className={isNewProduct(p) ? 'pcard-new pcard-sale below' : 'pcard-new pcard-sale'} />}
        <div className="pcard-actions">
          <button className="round-btn" onClick={() => ui.setQuick(p)} aria-label={t('quickView')} title={t('quickView')}><IconEye width="18" height="18" /></button>
          <button className="round-btn" disabled={isOut(p)} onClick={() => cart.add(p)} aria-label={t('add')} title={t('add')}><IconBag width="18" height="18" /></button>
        </div>
      </div>
      <div className="pcard-body">
        <p className="pcard-sub">{p.brand ? `${t('inspiredBy')} ${p.brand}` : catLabel(p.category, lang)}</p>
        <h3 className="pcard-title"><a href={url}><bdi>{p.name}</bdi></a></h3>
        <p className="pcard-price"><PriceRange sizes={sizes} was={wasOf(p)} />{sizes.length === 1 && sizes[0].s ? <span className="pcard-size"> · <bdi>{sizes[0].s}</bdi></span> : null}</p>
        {Number(p.reviews) > 0 && <Stars value={p.rating} count={p.reviews} label={t('reviewsWord')} />}
      </div>
    </article>
  );
}
