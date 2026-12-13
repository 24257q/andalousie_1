'use client';
import { isOut } from '@/lib/stockView';
import { useState } from 'react';
import { useLang, useCart, collectionUrl } from './Providers';
import { SHOP, money, catLabel, famLabel, wasOf } from '@/lib/config';
import { sizesOf, notesOf, describe } from '@/lib/product';
import Bottle from './Bottle';
import ProductCard from './ProductCard';
import { Stars, NoteCircle, SizePicker, PriceRange, Price, SaleTag } from './Bits';
import { IconWhatsapp, IconClose, IconTruck, IconChat, IconCard } from './Icons';

export default function ProductPage({ p, related, reviews }) {
  const { lang, t } = useLang();
  const cart = useCart();
  const sizes = sizesOf(p);
  const [size, setSize] = useState(sizes[0]);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('notes');
  const images = [p.image, ...String(p.gallery || '').split(/\s+/)].filter(Boolean);
  const [img, setImg] = useState(0);
  const [zoom, setZoom] = useState(false);
  const notes = notesOf(p);
  const hasNotes = notes.top.length + notes.heart.length + notes.base.length > 0;
  const d = describe(p, lang);
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const waText = encodeURIComponent(
    `${lang === 'ar' ? 'السلام عليكم، أريد طلب' : 'Bonjour, je souhaite commander'}: ${p.code} ${p.name}${size.s ? ` (${size.s})` : ''} × ${qty} = ${money(size.p * qty)}`
  );

  return (
    <>
      <nav className="breadcrumbs container">
        <a href="/">{t('home')}</a>
        <span>/</span>
        <a href={collectionUrl(p.category)}>{catLabel(p.category, lang)}</a>
        <span>/</span>
        <span className="current"><bdi>{p.name}</bdi></span>
      </nav>

      <section className="container pdp">
        {/* ---------- معرض الصور ---------- */}
        <div className="pdp-gallery">
          {images.length > 1 && (
            <div className="pdp-thumbs">
              {images.map((src, n) => (
                <button key={src} className={n === img ? 'thumb on' : 'thumb'} onClick={() => setImg(n)}>
                  <Bottle product={{ ...p, image: src }} />
                </button>
              ))}
            </div>
          )}
          <button className="pdp-main" onClick={() => setZoom(true)} title={t('zoom')}>
            <Bottle product={{ ...p, image: images[img] }} />
            <span className="pdp-code">{p.code}</span>
            <span className="zoom-hint">⤢ {t('zoom')}</span>
          </button>
        </div>

        {/* ---------- المعلومات والشراء ---------- */}
        <div className="pdp-info">
          {p.brand && <p className="pdp-inspired">{t('inspiredBy')} <strong><bdi>{p.brand}</bdi></strong></p>}
          <h1 className="pdp-title"><bdi>{p.name}</bdi></h1>
          <a href="#tabs" className="pdp-rating" onClick={() => setTab('reviews')}>
            <Stars value={avg} count={reviews.length} label={t('reviewsWord')} />
          </a>
          <p className="pdp-price"><Price value={size.p} was={wasOf(p)} /><SaleTag was={wasOf(p)} price={size.p} /></p>
          {sizes.length > 1 && <p className="pdp-range"><PriceRange sizes={sizes} /></p>}

          <SizePicker sizes={sizes} value={size} onChange={setSize} label={t('size')} />

          <div className="buy-row">
            <div className="stepper">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="-">−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(qty + 1)} aria-label="+">+</button>
            </div>
            <button className="btn-solid grow" disabled={isOut(p)} onClick={() => cart.add(p, qty, size)}>{isOut(p) ? t('outOfStock') : t('add')}</button>
          </div>
          <a className="btn-wa" href={`https://wa.me/${SHOP.whatsapp}?text=${waText}`} target="_blank" rel="noreferrer">
            <IconWhatsapp width="20" height="20" /> {t('orderNow')}
          </a>

          <ul className="pdp-meta">
            <li><span>{t('code')}:</span> <strong>{p.code}</strong></li>
            <li><span>{t('type')}:</span> {catLabel(p.category, lang)}</li>
            {p.family && <li><span>{t('family')}:</span> <a href={collectionUrl('all', p.family)}>{famLabel(p.family, lang)}</a></li>}
            {sizes.length === 1 && sizes[0].s && <li><span>{t('size')}:</span> <bdi>{sizes[0].s}</bdi></li>}
            <li><span>{t('availability')}:</span> {isOut(p) ? <span className="out-stock">● {t('outOfStock')}</span> : <span className="in-stock">● {t('inStock')}</span>}</li>
          </ul>

          <ul className="pdp-trust">
            <li><IconTruck width="22" height="22" /> {t('features')[0].text}</li>
            <li><IconCard width="22" height="22" /> {t('features')[2].text}</li>
            <li><IconChat width="22" height="22" /> {t('features')[1].text}</li>
          </ul>
        </div>
      </section>

      {/* ---------- التبويبات ---------- */}
      <section id="tabs" className="container pdp-tabs-wrap">
        <div className="tabs">
          {hasNotes && <button className={tab === 'notes' ? 'tab on solid' : 'tab'} onClick={() => setTab('notes')}>{t('notesTab')}</button>}
          <button className={tab === 'desc' || (!hasNotes && tab === 'notes') ? 'tab on solid' : 'tab'} onClick={() => setTab('desc')}>{t('descTab')}</button>
          <button className={tab === 'info' ? 'tab on solid' : 'tab'} onClick={() => setTab('info')}>{t('infoTab')}</button>
          <button className={tab === 'reviews' ? 'tab on solid' : 'tab'} onClick={() => setTab('reviews')}>{t('reviewsTab')} ({reviews.length})</button>
        </div>

        {tab === 'notes' && hasNotes && (
          <div className="pyramid">
            {[['top', notes.top], ['heart', notes.heart], ['base', notes.base]].map(([k, list]) =>
              list.length ? (
                <div key={k} className="pyramid-row">
                  <h3>{t(k)}</h3>
                  <div className="notes">{list.map((n) => <NoteCircle key={n.id} note={n} lang={lang} />)}</div>
                </div>
              ) : null
            )}
          </div>
        )}

        {(tab === 'desc' || (!hasNotes && tab === 'notes')) && (
          <div className="pdp-desc">
            {d.intro && <p className="lead">{d.intro}</p>}
            <p>{d.text}</p>
            <h3>{t('featuresTitle')}</h3>
            <ul className="check-list">{d.features.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
        )}

        {tab === 'info' && (
          <table className="info-table">
            <tbody>
              <tr><th>{t('code')}</th><td>{p.code}</td></tr>
              {p.brand && <tr><th>{t('inspiredLabel')}</th><td><bdi>{p.name} — {p.brand}</bdi></td></tr>}
              <tr><th>{t('type')}</th><td>{catLabel(p.category, lang)}</td></tr>
              {p.family && <tr><th>{t('family')}</th><td>{famLabel(p.family, lang)}</td></tr>}
              <tr><th>{t('sizesAvailable')}</th><td>{sizes.map((x) => <span key={x.s} className="info-size"><bdi>{x.s}</bdi> — <bdi>{money(x.p)}</bdi></span>)}</td></tr>
            </tbody>
          </table>
        )}

        {tab === 'reviews' && <Reviews productId={p.id} reviews={reviews} avg={avg} />}
      </section>

      {related.length > 0 && (
        <section className="section container">
          <h2 className="section-title">{t('related')}</h2>
          <div className="pgrid related">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}

      {zoom && (
        <div className="overlay center-overlay" onClick={() => setZoom(false)}>
          <button className="icon-btn zoom-close" aria-label={t('close')}><IconClose /></button>
          <div className="zoom-box" onClick={(e) => e.stopPropagation()}>
            <Bottle product={{ ...p, image: images[img] }} />
          </div>
        </div>
      )}

      {/* شريط شراء ثابت على الهاتف */}
      <div className="sticky-buy">
        <div className="sticky-info"><strong><bdi>{p.name}</bdi></strong><span><bdi>{money(size.p)}</bdi></span></div>
        <button className="btn-solid" disabled={isOut(p)} onClick={() => cart.add(p, qty, size)}>{isOut(p) ? t('outOfStock') : t('add')}</button>
      </div>
    </>
  );
}

function Reviews({ productId, reviews, avg }) {
  const { lang, t } = useLang();
  const [form, setForm] = useState({ name: '', rating: 0, body: '' });
  const [state, setState] = useState('');
  const counts = [5, 4, 3, 2, 1].map((s) => reviews.filter((r) => r.rating === s).length);

  async function submit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.rating) return setState('error');
    setState('sending');
    const res = await fetch('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, product_id: productId }) });
    setState(res.ok ? 'done' : 'error');
  }

  return (
    <div className="reviews">
      <div className="reviews-summary">
        {reviews.length ? (
          <>
            <div className="avg"><strong>{avg.toFixed(1)}</strong> <span>{t('outOf')}</span></div>
            <Stars value={avg} size={18} />
            <p className="muted">{t('basedOn')} {reviews.length} {t('reviewsWord')}</p>
            <div className="bars">
              {counts.map((c, n) => (
                <div key={n} className="bar-row"><span>{5 - n} ★</span><span className="bar-track"><span style={{ width: `${(c / reviews.length) * 100}%` }} /></span><span>{c}</span></div>
              ))}
            </div>
          </>
        ) : (
          <p className="muted">{t('noReviews')}</p>
        )}
      </div>

      <div className="reviews-list">
        {reviews.map((r) => (
          <div key={r.id} className="review">
            <div className="review-head"><strong>{r.name}</strong><span className="muted small">{String(r.created_at).slice(0, 10)}</span></div>
            <Stars value={r.rating} />
            {r.body && <p>{r.body}</p>}
          </div>
        ))}

        <form className="review-form" onSubmit={submit}>
          <h3>{t('writeReview')}</h3>
          {state === 'done' ? (
            <p className="ok-msg">{t('reviewThanks')}</p>
          ) : (
            <>
              <div className="rate-pick">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button type="button" key={s} className={form.rating >= s ? 'on' : ''} onClick={() => setForm({ ...form, rating: s })} aria-label={`${s}`}>★</button>
                ))}
              </div>
              <input placeholder={t('yourName')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={60} />
              <textarea placeholder={t('yourReview')} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} rows={3} maxLength={600} />
              {state === 'error' && <p className="error">{t('reviewError')}</p>}
              <button className="btn-solid" disabled={state === 'sending'}>{t('submitReview')}</button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
