'use client';
import { useActionState, useEffect, useState } from 'react';
import { createSale, getLoyalty } from '../../actions';
import { PAYMENTS, SHOP, LOYALTY, money } from '@/lib/config';
import Dots from '@/components/LoyaltyDots';

export default function SaleForm({ products }) {
  const [state, action, pending] = useActionState(createSale, null);
  const [lines, setLines] = useState([{ id: '', qty: 1 }]);
  const [delivery, setDelivery] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [loyalty, setLoyalty] = useState(null);
  const [useReward, setUseReward] = useState(false);
  const [rewardKey, setRewardKey] = useState('');

  const byId = Object.fromEntries(products.map((p) => [p.key, p]));
  const setLine = (i, patch) => setLines(lines.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const valid = lines.filter((l) => byId[l.id] && l.qty > 0);
  const isPerfume = (key) => LOYALTY.categories.includes(byId[key]?.category);
  const perfumeLines = [...new Set(valid.filter((l) => isPerfume(l.id)).map((l) => l.id))];
  const perfumesNow = valid.filter((l) => isPerfume(l.id)).reduce((s, l) => s + Number(l.qty), 0);

  // البحث عن رصيد الزبون عند كتابة الرقم
  useEffect(() => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 8) { setLoyalty(null); return; }
    const t = setTimeout(async () => {
      const l = await getLoyalty(phone);
      setLoyalty(l);
      if (l?.name && !name) setName(l.name);
    }, 400);
    return () => clearTimeout(t);
  }, [phone]); // eslint-disable-line react-hooks/exhaustive-deps

  const canReward = loyalty?.available > 0 && perfumeLines.length > 0;
  const activeReward = useReward && canReward;
  const rKey = perfumeLines.includes(rewardKey) ? rewardKey : perfumeLines[0];
  const rewardValue = activeReward && rKey ? byId[rKey].price : 0;

  const subtotal = valid.reduce((s, l) => s + byId[l.id].price * l.qty, 0);
  const totalDiscount = Math.min(subtotal, (Number(discount) || 0) + rewardValue);
  const total = subtotal - totalDiscount + (delivery ? SHOP.deliveryFee : 0);

  // الرصيد بعد هذه الفاتورة
  const after = loyalty ? loyalty.perfumes + perfumesNow - (activeReward ? 1 : 0) : perfumesNow;
  const afterProgress = after % LOYALTY.every;
  const newRewards = Math.floor(after / LOYALTY.every) - Math.floor((loyalty?.perfumes || 0) / LOYALTY.every);

  return (
    <form action={action}>
      <input type="hidden" name="items" value={JSON.stringify(valid.map((l) => ({ id: byId[l.id].id, size: byId[l.id].size, qty: Number(l.qty) })))} />
      {activeReward && <><input type="hidden" name="use_reward" value="1" /><input type="hidden" name="reward_key" value={rKey} /></>}

      <div className="panel">
        <h2>المنتجات</h2>
        {lines.map((l, i) => (
          <div key={i} className="sale-line">
            <select value={l.id} onChange={(e) => setLine(i, { id: e.target.value })}>
              <option value="">— اختر العطر (الكود) —</option>
              {products.map((p) => (
                <option key={p.key} value={p.key}>{p.code} · {p.name} {p.size} — {money(p.price)}</option>
              ))}
            </select>
            <input type="number" min="1" value={l.qty} onChange={(e) => setLine(i, { qty: Math.max(1, Number(e.target.value) || 1) })} />
            <span className="line-total">{byId[l.id] ? money(byId[l.id].price * l.qty) : '—'}</span>
            <button type="button" className="btn btn-light btn-sm" onClick={() => setLines(lines.length > 1 ? lines.filter((_, j) => j !== i) : [{ id: '', qty: 1 }])}>✕</button>
          </div>
        ))}
        <button type="button" className="btn btn-light btn-sm" onClick={() => setLines([...lines, { id: '', qty: 1 }])}>＋ منتج آخر</button>
      </div>

      <div className="panel">
        <h2>الزبون والدفع</h2>
        <div className="form-grid">
          <label className="field"><span>رقم الهاتف (لنقاط الولاء)</span><input name="phone" dir="ltr" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="36 89 08 09" /></label>
          <label className="field"><span>اسم الزبون</span><input name="customer_name" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="field"><span>طريقة الدفع</span>
            <select name="payment" defaultValue="cash">{PAYMENTS.map((p) => <option key={p.id} value={p.id}>{p.ar}</option>)}</select>
          </label>
          <label className="field"><span>المصدر</span>
            <select name="source" defaultValue="shop"><option value="shop">المحل</option><option value="site">طلب واتساب / الموقع</option></select>
          </label>
          <label className="field"><span>تخفيض إضافي (MRU)</span><input type="number" min="0" name="discount" value={discount} onChange={(e) => setDiscount(e.target.value)} /></label>
          <label className="field check" style={{ alignSelf: 'end' }}>
            <input type="checkbox" name="delivery" checked={delivery} onChange={(e) => setDelivery(e.target.checked)} />
            <span>توصيل {SHOP.deliveryFee ? `(+${SHOP.deliveryFee} MRU)` : '(مجاني)'}</span>
          </label>
          {delivery && <label className="field full"><span>العنوان</span><input name="address" /></label>}
          <label className="field full"><span>ملاحظة</span><input name="note" /></label>
        </div>

        {/* ---------- بطاقة الولاء ---------- */}
        {phone.replace(/\D/g, '').length >= 8 && (
          <div className={loyalty?.available > 0 ? 'loyalty-card gift' : 'loyalty-card'}>
            <div className="lc-head">
              <strong>🎁 نقاط الولاء</strong>
              <span className="muted small">كل {LOYALTY.every} عطور = عطر مجاني</span>
            </div>
            {!loyalty || loyalty.perfumes + loyalty.used === 0 ? (
              <p className="muted small" style={{ margin: '6px 0' }}>زبون جديد — تبدأ نقاطه من هذه الفاتورة.</p>
            ) : (
              <p style={{ margin: '6px 0' }}>
                اشترى <strong>{loyalty.perfumes}</strong> عطر حتى الآن · استعمل <strong>{loyalty.used}</strong> عطر مجاني
              </p>
            )}
            <Dots value={loyalty?.progress || 0} />
            {loyalty?.available > 0 && (
              <div className="lc-reward">
                <strong>✓ لديه {loyalty.available} عطر مجاني متاح!</strong>
                {perfumeLines.length ? (
                  <label className="check">
                    <input type="checkbox" checked={useReward} onChange={(e) => setUseReward(e.target.checked)} />
                    <span>استعمال العطر المجاني في هذه الفاتورة:</span>
                    <select value={rKey} onChange={(e) => setRewardKey(e.target.value)} disabled={!useReward} style={{ width: 'auto' }}>
                      {perfumeLines.map((k) => <option key={k} value={k}>{byId[k].code} · {byId[k].name} {byId[k].size} ({money(byId[k].price)})</option>)}
                    </select>
                  </label>
                ) : (
                  <span className="muted small">أضف العطر الذي يختاره الزبون إلى المنتجات لاستعمال المكافأة.</span>
                )}
              </div>
            )}
            {perfumesNow > 0 && (
              <p className="small" style={{ margin: '8px 0 0' }}>
                بعد هذه الفاتورة: <strong>{afterProgress}/{LOYALTY.every}</strong>
                {newRewards > 0 && <span className="lc-new"> · 🎉 سيكسب {newRewards} عطر مجاني جديد!</span>}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          {rewardValue > 0 && <div className="small" style={{ color: '#166534' }}>🎁 عطر مجاني: − {money(rewardValue)}</div>}
          <div style={{ fontSize: '1.3rem' }}>المجموع: <strong>{money(total)}</strong></div>
        </div>
        <div className="toolbar">
          {state?.error && <span className="error">{state.error}</span>}
          <button className="btn btn-dark" disabled={pending || !valid.length}>{pending ? 'جاري الحفظ…' : 'حفظ وطباعة الفاتورة'}</button>
        </div>
      </div>
    </form>
  );
}

