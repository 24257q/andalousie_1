import { notFound } from 'next/navigation';
import { getOrder } from '@/lib/orders';
import { deleteOrder } from '../../../actions';
import ConfirmButton from '../../../ConfirmButton';
import { SHOP, LOYALTY, COUNTED_STATUSES, money, payLabel, statusLabel } from '@/lib/config';
import { loyaltyFor } from '@/lib/loyalty';
import LoyaltyDots from '@/components/LoyaltyDots';
import PrintButton from './PrintButton';

export default async function Invoice({ params }) {
  const { id } = await params;
  const o = await getOrder(Number(id));
  if (!o) notFound();
  // رصيد الولاء كما هو عند هذه الفاتورة (يشمل هذه الفاتورة)
  const loyalty = o.phone ? await loyaltyFor(o.phone, { beforeOrderId: o.id + 1 }) : null;
  const counted = COUNTED_STATUSES.includes(o.status);
  const extraDiscount = o.discount - (o.reward_value || 0) - (o.promo_value || 0);

  return (
    <>
      <div className="page-head no-print">
        <h1>فاتورة #{o.id}</h1>
        <div className="toolbar">
          <PrintButton />
          <a href="/admin/new-sale" className="btn btn-light btn-sm">＋ بيع جديد</a>
          <a href="/admin/orders" className="btn btn-light btn-sm">الطلبات</a>
          <form action={deleteOrder}>
            <input type="hidden" name="id" value={o.id} />
            <ConfirmButton className="btn btn-danger btn-sm" message={`حذف الطلب #${o.id} نهائياً؟ لا يمكن التراجع، وتعود كمياته إلى المخزون. لإلغائه فقط غيّر حالته إلى «ملغى».`}>حذف</ConfirmButton>
          </form>
        </div>
      </div>

      <div className="invoice">
        <div className="inv-head">
          <div className="inv-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" className="logo-mark big" />
            <div>
            <div className="logo-main">ANDALOUSIE</div>
            <div>{SHOP.nameAr} — {SHOP.nameFr}</div>
            <div className="muted small">{SHOP.addressAr} · WhatsApp +{SHOP.whatsapp}</div>
            </div>
          </div>
          <div style={{ textAlign: 'end' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>فاتورة / Facture</div>
            <div>#{o.id}</div>
            <div className="muted small">{o.created_at.slice(0, 16)}</div>
          </div>
        </div>

        <div className="inv-meta">
          <div><span className="muted">الزبون / Client: </span>{o.customer_name || '—'}</div>
          <div><span className="muted">الهاتف / Tél: </span><span dir="ltr">{o.phone || '—'}</span></div>
          <div><span className="muted">الدفع / Paiement: </span>{payLabel(o.payment)} / {payLabel(o.payment, 'fr')}</div>
          <div><span className="muted">الحالة: </span>{statusLabel(o.status)}</div>
          {o.delivery ? <div style={{ gridColumn: '1 / -1' }}><span className="muted">العنوان / Adresse: </span>{o.address}</div> : null}
        </div>

        <table>
          <thead><tr><th>الكود / Code</th><th>المنتج / Produit</th><th>الكمية / Qté</th><th>السعر / Prix</th><th>المجموع / Total</th></tr></thead>
          <tbody>{o.items.map((i) => (
            <tr key={i.id}><td>{i.code}</td><td>{i.name}{i.size ? ` — ${i.size}` : ''}</td><td>{i.qty}</td><td>{money(i.price)}</td><td>{money(i.price * i.qty)}</td></tr>
          ))}</tbody>
        </table>

        <div className="inv-total">
          <div><span>المجموع الفرعي / Sous-total</span><span>{money(o.subtotal)}</span></div>
          {o.reward ? <div className="inv-gift"><span>🎁 عطر مجاني / Offert ({o.reward_item})</span><span>− {money(o.reward_value)}</span></div> : null}
          {o.promo_value > 0 ? <div className="inv-gift"><span>🇲🇷 عرض 28 نوفمبر / Offre 28 nov. ({o.promo_item} → {money(o.promo_price)})</span><span>− {money(o.promo_value)}</span></div> : null}
          {extraDiscount > 0 && <div><span>تخفيض / Remise</span><span>− {money(extraDiscount)}</span></div>}
          {o.delivery_fee > 0 && <div><span>التوصيل / Livraison</span><span>{money(o.delivery_fee)}</span></div>}
          <div className="grand"><span>المجموع / Total</span><span>{money(o.total)}</span></div>
        </div>

        {o.note && <p className="small"><span className="muted">ملاحظة: </span>{o.note}</p>}

        {loyalty && (
          <div className="inv-loyalty">
            <div className="il-head">
              <strong>🎁 بطاقة الولاء / Carte fidélité</strong>
              <span className="muted small">كل {LOYALTY.every} عطور = عطر مجاني · {LOYALTY.every} parfums = 1 offert</span>
            </div>
            <LoyaltyDots value={loyalty.progress} />
            <div className="il-stats">
              <span>مجموع العطور المشتراة: <strong>{loyalty.perfumes}</strong></span>
              <span>المتبقي للعطر المجاني: <strong>{loyalty.toNext}</strong></span>
              {loyalty.available > 0 && <span className="il-ready">✓ لديك {loyalty.available} عطر مجاني في زيارتك القادمة!</span>}
            </div>
            {!counted && <p className="muted small" style={{ margin: '6px 0 0' }}>* تُحسب عطور هذا الطلب بعد تأكيده.</p>}
          </div>
        )}
        <div className="inv-foot">شكراً لثقتكم — Merci pour votre confiance</div>
      </div>
    </>
  );
}
