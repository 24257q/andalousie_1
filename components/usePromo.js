'use client';
import { useEffect, useState } from 'react';

// حالة عرض 28 نوفمبر من الخادم (كم مكاناً بقي وبأي سعر)
export default function usePromo(refreshKey) {
  const [promo, setPromo] = useState(null);
  useEffect(() => {
    let alive = true;
    fetch('/api/promo', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => alive && setPromo(d))
      .catch(() => {});
    return () => { alive = false; };
  }, [refreshKey]);
  return promo?.active ? promo : null;
}
