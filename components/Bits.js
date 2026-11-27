'use client';
// عناصر صغيرة مشتركة: النجوم، دائرة المكون، اختيار الحجم
import { useEffect, useRef, useState } from 'react';
import { money } from '@/lib/config';

export function Stars({ value = 0, size = 14, count, label }) {
  const v = Math.round(Number(value) * 2) / 2;
  return (
    <span className="stars" aria-label={`${v}/5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24">
          <defs>
            <linearGradient id={`half-${i}`}>
              <stop offset="50%" stopColor="#f5b301" />
              <stop offset="50%" stopColor="#ddd" />
            </linearGradient>
          </defs>
          <path
            d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
            fill={v >= i ? '#f5b301' : v >= i - 0.5 ? `url(#half-${i})` : '#ddd'}
          />
        </svg>
      ))}
      {count !== undefined && <span className="stars-count">{count} {label}</span>}
    </span>
  );
}

// صورة حقيقية إن وُجدت في المسار، وإلا يظهر الرمز البديل
export function PhotoOr({ src, alt, fallback, className }) {
  const ref = useRef(null);
  const [failed, setFailed] = useState(!src);
  useEffect(() => {
    setFailed(!src);
  }, [src]);
  useEffect(() => {
    const img = ref.current; // إذا فشل التحميل قبل تشغيل React
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [src]);
  if (failed) return fallback;
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />;
}

// صور المكونات: ضع الصورة في public/notes/<id>.webp (مثال: public/notes/bergamot.webp)
export function NoteCircle({ note, lang }) {
  return (
    <div className="note">
      <span className="note-img" style={{ background: note.c }}>
        <PhotoOr src={note.img || `/notes/${note.id}.webp`} alt={note[lang]} fallback={<span className="note-emoji">{note.e}</span>} />
      </span>
      <span className="note-name">{note[lang]}</span>
    </div>
  );
}

export function SizePicker({ sizes, value, onChange, label }) {
  if (sizes.length <= 1) return null;
  return (
    <div className="size-picker">
      <span className="size-label">{label}: <strong>{value.s}</strong></span>
      <div className="size-options">
        {sizes.map((x) => (
          <button key={x.s} type="button" className={x.s === value.s ? 'size-opt on' : 'size-opt'} onClick={() => onChange(x)}>
            <bdi>{x.s}</bdi>
          </button>
        ))}
      </div>
    </div>
  );
}

// was: السعر قبل التخفيض — يظهر مشطوباً قبل السعر الحالي (فقط إذا كان أكبر منه)
export function Price({ value, was }) {
  if (!(was > value)) return <bdi>{money(value)}</bdi>;
  return (
    <span className="price-sale">
      <s className="price-was"><bdi>{money(was)}</bdi></s> <bdi className="price-now">{money(value)}</bdi>
    </span>
  );
}

export function PriceRange({ sizes, from, was }) {
  const prices = sizes.map((x) => x.p);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? <Price value={min} was={was} /> : <><bdi>{money(min)}</bdi> – <bdi>{money(max)}</bdi></>;
}

// شارة نسبة التخفيض (مثلاً -33%)
export function SaleTag({ was, price, className = 'sale-tag' }) {
  const pct = was > price ? Math.round(((was - price) / was) * 100) : 0;
  return pct > 0 ? <span className={className}>-{pct}%</span> : null;
}
