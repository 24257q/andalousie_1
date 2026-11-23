// صورة مؤقتة للمنتج (قنينة مرسومة) — تُستبدل تلقائياً عند إضافة رابط صورة للمنتج
const COLORS = {
  men: ['#1f2933', '#46586a'],
  women: ['#6b3442', '#c48a99'],
  unisex: ['#3b2d22', '#9c7a52'],
  home: ['#33413a', '#7f9886'],
  car: ['#2b2b2b', '#7d7d7d'],
};

export default function Bottle({ product, className = '' }) {
  if (product.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={product.image} alt={product.name} className={`bottle-img ${className}`} loading="lazy" />;
  }
  const [dark, light] = COLORS[product.category] || COLORS.unisex;
  const gid = `g-${product.code}`;
  const car = product.category === 'car';
  const home = product.category === 'home';
  return (
    <svg viewBox="0 0 200 250" className={`bottle-svg ${className}`} role="img" aria-label={product.name}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      <rect width="200" height="250" fill="#f4f3f1" />
      <ellipse cx="100" cy="214" rx="56" ry="6" fill="#000" opacity="0.07" />
      {car ? (
        <g>
          <path d="M100 36 v30" stroke="#b9a07a" strokeWidth="2.5" />
          <rect x="66" y="66" width="68" height="112" rx="34" fill={`url(#${gid})`} />
          <circle cx="100" cy="80" r="4" fill="#f4f3f1" />
        </g>
      ) : (
        <g>
          <rect x="86" y="40" width="28" height="24" rx="3" fill="#c2a878" />
          <rect x="91" y="62" width="18" height="10" fill="#9c845c" />
          <rect x={home ? 58 : 64} y="70" width={home ? 84 : 72} height="140" rx={home ? 8 : 12} fill={`url(#${gid})`} />
          <rect x={home ? 66 : 72} y="80" width="8" height="118" rx="4" fill="#fff" opacity="0.16" />
        </g>
      )}
      <text x="100" y={car ? 134 : 146} textAnchor="middle" fill="#f4ead8" fontSize="17" fontFamily="Cairo, sans-serif" letterSpacing="2" fontWeight="600">
        {product.code}
      </text>
    </svg>
  );
}
