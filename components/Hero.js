'use client';
import { useEffect, useState } from 'react';
import { useLang, useUi } from './Providers';
import { HERO_SLIDES } from '@/lib/config';

// بانر رئيسي متحرك. لتغيير الصور: عدّل HERO_SLIDES في lib/config.js
export default function Hero() {
  const { t } = useLang();
  const ui = useUi();
  const texts = t('slides');
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % HERO_SLIDES.length), 6000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className={`hero${HERO_SLIDES.some((s) => s.image) ? ' hero-banner' : ''}`}>
      {HERO_SLIDES.map((s, n) => {
        const tx = texts[n] || texts[0];
        return (
          <div
            key={n}
            className={`slide${n === i ? ' active' : ''}${s.dark ? ' dark' : ''}${s.image ? ' banner' : ''}`}
            style={{ background: s.bg }}
            aria-hidden={n !== i}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {s.image && <img src={s.image} alt="" className="slide-img" loading={n === 0 ? 'eager' : 'lazy'} />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {s.art && <img src={s.art} alt="" className="slide-art-img" loading={n === 0 ? 'eager' : 'lazy'} />}
            <div className="container slide-content">
              <p className="slide-eyebrow">{tx.eyebrow}</p>
              <h1 className="slide-title">{tx.title}</h1>
              <p className="slide-text">{tx.text}</p>
              <button className="btn-solid" onClick={() => ui.goTo(s.goTo || 'new')}>{tx.cta}</button>
            </div>
          </div>
        );
      })}
      <div className="dots">
        {HERO_SLIDES.map((s, n) => (
          <button key={n} className={n === i ? 'dot on' : 'dot'} onClick={() => setI(n)} aria-label={`${n + 1}`} />
        ))}
      </div>
    </section>
  );
}
