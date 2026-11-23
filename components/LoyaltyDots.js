import { LOYALTY } from '@/lib/config';

// 10 دوائر تمثل التقدم نحو العطر المجاني (تُستعمل في نموذج البيع والفاتورة والزبائن)
export default function LoyaltyDots({ value = 0, every = LOYALTY.every, small }) {
  return (
    <div className={small ? 'lc-dots small' : 'lc-dots'} aria-label={`${value}/${every}`}>
      {Array.from({ length: every }).map((_, i) => (
        <span key={i} className={i < value ? 'on' : ''}>{i === every - 1 ? '🎁' : ''}</span>
      ))}
      <span className="lc-count">{value}/{every}</span>
    </div>
  );
}
