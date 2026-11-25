'use client';
import { useEffect, useMemo, useState } from 'react';
import { useLang, useCart, useUi, collectionUrl } from './Providers';
import { SHOP, LOGO, money } from '@/lib/config';
import { priceRange } from '@/lib/product';
import { IconSearch, IconBag, IconMenu, IconClose } from './Icons';
import Bottle from './Bottle';
import usePromo from './usePromo';

function Logo() {
  const { lang } = useLang();
  return (
    <span className="logo-wrap">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {LOGO && <img src={LOGO} alt={SHOP.nameFr} className="logo-mark" />}
      <span className="logo">
        <span className="logo-main">ANDALOUSIE</span>
        <span className="logo-sub">{lang === 'ar' ? 'دار العطور' : 'Maison de parfums'}</span>
      </span>
    </span>
  );
}

function AnnouncementBar() {
  const { t } = useLang();
  const msgs = t('announcements');
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % msgs.length), 4000);
    return () => clearInterval(id);
  }, [msgs.length]);
  return (
    <div className="announce">
      <p key={i} className="announce-msg">{msgs[i]}</p>
    </div>
  );
}

// شريط عرض 28 نوفمبر (يختفي تلقائياً عند انتهاء العرض)
function PromoBar() {
  const { t } = useLang();
  const promo = usePromo();
  if (!promo) return null;
  return <div className="promo-bar">{t('promoBar')(promo)}</div>;
}

function SearchOverlay({ products }) {
  const { lang, t } = useLang();
  const ui = useUi();
  const [q, setQ] = useState('');
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return products.filter((p) => `${p.code} ${p.name} ${p.brand}`.toLowerCase().includes(s)).slice(0, 8);
  }, [q, products]);
  if (!ui.searchOpen) return null;
  return (
    <div className="overlay" onClick={() => ui.setSearchOpen(false)}>
      <div className="search-panel" onClick={(e) => e.stopPropagation()}>
        <div className="container search-row">
          <IconSearch />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchPlaceholder')} />
          <button className="icon-btn" onClick={() => ui.setSearchOpen(false)} aria-label={t('close')}><IconClose /></button>
        </div>
        <div className="container">
          {!q && <p className="muted small search-hint">{t('searchHint')}</p>}
          {q && results.length === 0 && <p className="muted small search-hint">{t('noResults')}</p>}
          <ul className="search-results">
            {results.map((p) => (
              <li key={p.id}>
                <a href={`/p/${p.code.toLowerCase()}`} onClick={() => ui.setSearchOpen(false)}>
                  <span className="sr-thumb"><Bottle product={p} /></span>
                  <span className="sr-info">
                    <span className="sr-code">{p.code}{p.brand ? ` · ${t('inspiredBy')} ${p.brand}` : ''}</span>
                    <strong><bdi>{p.name}</bdi></strong>
                  </span>
                  <span className="sr-price">{money(priceRange(p)[0])}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function MobileMenu() {
  const { lang, setLang, t } = useLang();
  const ui = useUi();
  if (!ui.menuOpen) return null;
  return (
    <div className="overlay" onClick={() => ui.setMenuOpen(false)}>
      <aside className="side-drawer start" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <strong>{t('menu')}</strong>
          <button className="icon-btn" onClick={() => ui.setMenuOpen(false)} aria-label={t('close')}><IconClose /></button>
        </div>
        <nav className="mobile-nav">
          <a href="/">{t('home')}</a>
          <a href={collectionUrl('all')}>{t('allProducts')}</a>
          {ui.cats.map((c) => <a key={c.id} href={collectionUrl(c.id)}>{c[lang]}</a>)}
        </nav>
        <div className="mobile-lang">
          <button className={lang === 'ar' ? 'on' : ''} onClick={() => setLang('ar')}>العربية</button>
          <button className={lang === 'fr' ? 'on' : ''} onClick={() => setLang('fr')}>Français</button>
        </div>
      </aside>
    </div>
  );
}

export default function Header({ products }) {
  const { lang, setLang, t } = useLang();
  const cart = useCart();
  const ui = useUi();
  return (
    <>
      <PromoBar />
      <AnnouncementBar />
      <header className="site-header">
        <div className="container header-row">
          <div className="h-start">
            <button className="icon-btn only-mobile" onClick={() => ui.setMenuOpen(true)} aria-label={t('menu')}><IconMenu /></button>
            <a href="/" className="only-desktop"><Logo /></a>
          </div>
          <a href="/" className="only-mobile h-logo-center"><Logo /></a>
          <nav className="main-nav only-desktop">
            <a href="/">{t('home')}</a>
            <a href={collectionUrl('all')}>{t('allProducts')}</a>
            {ui.cats.map((c) => <a key={c.id} href={collectionUrl(c.id)}>{c[lang]}</a>)}
          </nav>
          <div className="h-end">
            <button className="lang-switch only-desktop" onClick={() => setLang(lang === 'ar' ? 'fr' : 'ar')}>{lang === 'ar' ? 'FR' : 'عربي'}</button>
            <button className="icon-btn" onClick={() => ui.setSearchOpen(true)} aria-label={t('search')}><IconSearch /></button>
            <button className="icon-btn cart-icon" onClick={() => cart.setOpen(true)} aria-label={t('cart')}>
              <IconBag />
              <span className="count">{cart.count}</span>
            </button>
          </div>
        </div>
      </header>
      <SearchOverlay products={products} />
      <MobileMenu />
    </>
  );
}
