'use client';
import { useState } from 'react';
import { useLang, useCart } from './Providers';
import { SHOP, PAYMENTS, money } from '@/lib/config';
import Bottle from './Bottle';
import { IconClose, IconBag, IconWhatsapp } from './Icons';

export default function CartDrawer() {
  const { lang, t } = useLang();
  const cart = useCart();
  const [form, setForm] = useState({ customer_name: '', phone: '', address: '', delivery: false, payment: 'cash', note: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const fee = form.delivery ? SHOP.deliveryFee : 0;
  const total = cart.subtotal + fee;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!form.customer_name.trim() || !form.phone.trim()) return setError(t('required'));
    if (form.delivery && !form.address.trim()) return setError(t('addressRequired'));
    setSending(true);

    // 1) حفظ الطلب في لوحة الأدمين
    let orderId = null;
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, items: cart.items.map((i) => ({ id: i.id, qty: i.qty, size: i.size })) }),
      });
      if (res.ok) orderId = (await res.json()).id;
    } catch {}

    // 2) فتح واتساب برسالة جاهزة
    const pay = PAYMENTS.find((p) => p.id === form.payment)?.[lang];
    const lines = [
      `${orderId ? `${t('orderNo')} #${orderId}` : t('newOrder')} — ${lang === 'ar' ? SHOP.nameAr : SHOP.nameFr}`,
      '',
      ...cart.items.map((i) => `• ${i.code} ${i.name}${i.size ? ` (${i.size})` : ''} × ${i.qty} = ${money(i.price * i.qty)}`),
      '',
      `${t('subtotal')}: ${money(cart.subtotal)}`,
      form.delivery ? `${t('deliveryFee')}: ${money(fee)}` : `${t('delivery')}: ${t('pickup')}`,
      `${t('total')}: ${money(total)}`,
      '',
      `${t('name')}: ${form.customer_name}`,
      `${t('phone')}: ${form.phone}`,
      form.delivery ? `${t('address')}: ${form.address}` : null,
      `${t('payment')}: ${pay}`,
      form.note ? `${t('note')}: ${form.note}` : null,
    ].filter((l) => l !== null);

    cart.clear();
    cart.setOpen(false);
    setSending(false);
    window.location.href = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  if (!cart.open) return null;

  return (
    <div className="drawer-backdrop" onClick={() => cart.setOpen(false)}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <strong>{t('cart')} ({cart.count})</strong>
          <button className="icon-btn" onClick={() => cart.setOpen(false)} aria-label={t('close')}><IconClose /></button>
        </div>

        {cart.items.length === 0 ? (
          <div className="empty-cart">
            <IconBag width="48" height="48" strokeWidth="1" />
            <p>{t('emptyCart')}</p>
            <button className="btn-solid" onClick={() => cart.setOpen(false)}>{t('continueShopping')}</button>
          </div>
        ) : (
          <form onSubmit={submit} className="drawer-body">
            <ul className="cart-list">
              {cart.items.map((i) => (
                <li key={i.key} className="cart-item">
                  <a className="cart-thumb" href={`/p/${i.code.toLowerCase()}`}><Bottle product={i} /></a>
                  <div className="cart-info">
                    <strong>{i.code} · <bdi>{i.name}</bdi></strong>
                    <span className="muted small"><bdi>{i.size}</bdi> · <bdi>{money(i.price)}</bdi></span>
                    <div className="qty">
                      <button type="button" onClick={() => cart.setQty(i.key, i.qty - 1)}>−</button>
                      <span>{i.qty}</span>
                      <button type="button" onClick={() => cart.setQty(i.key, i.qty + 1)}>+</button>
                      <button type="button" className="link-btn" onClick={() => cart.setQty(i.key, 0)}>{t('remove')}</button>
                    </div>
                  </div>
                  <strong className="cart-line-total">{money(i.price * i.qty)}</strong>
                </li>
              ))}
            </ul>

            <div className="checkout">
              <input placeholder={t('name')} value={form.customer_name} onChange={set('customer_name')} />
              <input placeholder={t('phone')} value={form.phone} onChange={set('phone')} inputMode="tel" dir="ltr" />

              <div className="radio-row">
                <label className={!form.delivery ? 'radio on' : 'radio'}>
                  <input type="radio" checked={!form.delivery} onChange={() => setForm({ ...form, delivery: false })} />
                  {t('pickup')}
                </label>
                <label className={form.delivery ? 'radio on' : 'radio'}>
                  <input type="radio" checked={form.delivery} onChange={() => setForm({ ...form, delivery: true })} />
                  {t('homeDelivery')}
                </label>
              </div>
              {form.delivery && <input placeholder={t('address')} value={form.address} onChange={set('address')} />}

              <label className="lbl">{t('payment')}</label>
              <select value={form.payment} onChange={set('payment')}>
                {PAYMENTS.map((p) => <option key={p.id} value={p.id}>{p[lang]}</option>)}
              </select>
              <textarea placeholder={t('note')} value={form.note} onChange={set('note')} rows={2} />

              <div className="totals">
                <div><span>{t('subtotal')}</span><span>{money(cart.subtotal)}</span></div>
                <div><span>{t('deliveryFee')}</span><span>{money(fee)}</span></div>
                <div className="grand"><span>{t('total')}</span><span>{money(total)}</span></div>
              </div>

              {error && <p className="error">{error}</p>}
              <button className="btn-wa" disabled={sending}><IconWhatsapp width="20" height="20" /> {sending ? t('sending') : t('order')}</button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
