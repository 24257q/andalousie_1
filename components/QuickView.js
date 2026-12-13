'use client';
import { isOut } from '@/lib/stockView';
import { useEffect, useState } from 'react';
import { useLang, useCart, useUi } from './Providers';
import { SHOP, money, catLabel, famLabel, wasOf } from '@/lib/config';
import { sizesOf, notesOf } from '@/lib/product';
import Bottle from './Bottle';
import { Stars, NoteCircle, SizePicker, Price, SaleTag } from './Bits';
import { IconClose, IconWhatsapp } from './Icons';

export default function QuickView() {
  const { lang, t } = useLang();
  const cart = useCart();
  const ui = useUi();
  const p = ui.quick;
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState(null);
  useEffect(() => {
    setQty(1);
    setSize(p ? sizesOf(p)[0] : null);
  }, [p?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!p || !size) return null;

  const sizes = sizesOf(p);
  const top = notesOf(p).top.slice(0, 4);
  const close = () => ui.setQuick(null);
  const waText = encodeURIComponent(
    `${lang === 'ar' ? 'السلام عليكم، أريد طلب' : 'Bonjour, je souhaite commander'}: ${p.code} ${p.name}${size.s ? ` (${size.s})` : ''} × ${qty} = ${money(size.p * qty)}`
  );

  return (
    <div className="overlay center-overlay" onClick={close}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-close" onClick={close} aria-label={t('close')}><IconClose /></button>
        <div className="modal-media"><Bottle product={p} /></div>
        <div className="modal-body">
          <p className="pcard-sub">{p.brand ? `${t('inspiredBy')} ${p.brand}` : catLabel(p.category, lang)}</p>
          <h2 className="modal-title"><bdi>{p.name}</bdi></h2>
          {Number(p.reviews) > 0 && <Stars value={p.rating} count={p.reviews} label={t('reviewsWord')} />}
          <p className="modal-price"><Price value={size.p} was={wasOf(p)} /><SaleTag was={wasOf(p)} price={size.p} /></p>
          <SizePicker sizes={sizes} value={size} onChange={setSize} label={t('size')} />
          {top.length > 0 && (
            <div className="qv-notes">
              <span className="size-label">{t('top')}</span>
              <div className="notes small">{top.map((n) => <NoteCircle key={n.id} note={n} lang={lang} />)}</div>
            </div>
          )}
          <dl className="specs">
            <div><dt>{t('code')}</dt><dd>{p.code}</dd></div>
            {sizes.length === 1 && size.s && <div><dt>{t('size')}</dt><dd><bdi>{size.s}</bdi></dd></div>}
            {p.family && <div><dt>{t('family')}</dt><dd>{famLabel(p.family, lang)}</dd></div>}
          </dl>
          <div className="buy-row">
            <div className="stepper">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(qty + 1)}>+</button>
            </div>
            <button className="btn-solid grow" disabled={isOut(p)} onClick={() => { cart.add(p, qty, size); close(); }}>{isOut(p) ? t('outOfStock') : t('add')}</button>
          </div>
          <a className="btn-wa" href={`https://wa.me/${SHOP.whatsapp}?text=${waText}`} target="_blank" rel="noreferrer">
            <IconWhatsapp width="20" height="20" /> {t('orderNow')}
          </a>
          <a className="qv-more" href={`/p/${p.code.toLowerCase()}`}>{t('viewDetails')} ←</a>
        </div>
      </div>
    </div>
  );
}
