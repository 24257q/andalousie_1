'use client';
import { useLang, useCart, useUi, collectionUrl } from './Providers';
import { SHOP, PAYMENTS, LOGO } from '@/lib/config';
import { IconTruck, IconChat, IconCard, IconStore, IconSearch, IconBag, IconWhatsapp, IconInstagram, IconTiktok } from './Icons';

export function Features() {
  const { t } = useLang();
  const icons = [IconTruck, IconChat, IconCard];
  return (
    <section className="features">
      <div className="container features-grid">
        {t('features').map((f, n) => {
          const Icon = icons[n];
          return (
            <div key={n} className="feature">
              <Icon width="36" height="36" strokeWidth="1.2" />
              <div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Footer() {
  const { lang, t } = useLang();
  const ui = useUi();
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {LOGO && <img src={LOGO} alt="" className="logo-mark big" />}
            <div className="logo-main">ANDALOUSIE</div>
          </div>
          <p>{t('about')}</p>
          <p>{lang === 'ar' ? SHOP.addressAr : SHOP.addressFr}</p>
          <p dir="ltr" className="footer-phone">+{SHOP.whatsapp}</p>
        </div>
        <div>
          <h4>{t('categories')}</h4>
          <ul>
            {ui.cats.map((c) => <li key={c.id}><a href={collectionUrl(c.id)}>{c[lang]}</a></li>)}
          </ul>
        </div>
        <div>
          <h4>{t('payWith')}</h4>
          <ul>{PAYMENTS.map((p) => <li key={p.id}>{p[lang]}</li>)}</ul>
        </div>
        <div>
          <h4>{t('contact')}</h4>
          <a className="footer-wa" href={`https://wa.me/${SHOP.whatsapp}`} target="_blank" rel="noreferrer">
            <IconWhatsapp width="18" height="18" /> WhatsApp
          </a>
          {SHOP.instagram && (
            <a className="footer-social" href={SHOP.instagram} target="_blank" rel="noreferrer">
              <IconInstagram width="18" height="18" /> Instagram
            </a>
          )}
          {SHOP.tiktok && (
            <a className="footer-social" href={SHOP.tiktok} target="_blank" rel="noreferrer">
              <IconTiktok width="18" height="18" /> TikTok
            </a>
          )}
        </div>
      </div>
      <div className="container">
        <p className="disclaimer">{t('disclaimer')}</p>
      </div>
      <div className="copy">© {new Date().getFullYear()} {lang === 'ar' ? SHOP.nameAr : SHOP.nameFr} — {t('rights')}</div>
    </footer>
  );
}

// شريط سفلي ثابت على الهاتف
export function MobileBar() {
  const { t } = useLang();
  const cart = useCart();
  const ui = useUi();
  return (
    <nav className="mobile-bar">
      <a href={collectionUrl('all')}><IconStore /><span>{t('shop')}</span></a>
      <button onClick={() => ui.setSearchOpen(true)}><IconSearch /><span>{t('search')}</span></button>
      <button onClick={() => cart.setOpen(true)} className="mb-cart"><IconBag /><span className="count">{cart.count}</span><span>{t('cart')}</span></button>
      <a href={`https://wa.me/${SHOP.whatsapp}`} target="_blank" rel="noreferrer"><IconWhatsapp /><span>{t('whatsapp')}</span></a>
    </nav>
  );
}
