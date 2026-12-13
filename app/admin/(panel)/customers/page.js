import { customers } from '@/lib/reports';
import { loyaltyAll, summarize } from '@/lib/loyalty';
import { money, LOYALTY, SHOP } from '@/lib/config';
import LoyaltyDots from '@/components/LoyaltyDots';

export default async function Customers({ searchParams }) {
  const { q = '', filter = '' } = await searchParams;
  const [all, loyalty] = await Promise.all([customers(), loyaltyAll()]);
  let list = all.map((c) => ({ ...c, l: loyalty[c.phone] || summarize(0, 0) }));
  if (q) list = list.filter((c) => `${c.name} ${c.phone}`.toLowerCase().includes(q.toLowerCase()));
  if (filter === 'gift') list = list.filter((c) => c.l.available > 0);
  if (filter === 'close') list = list.filter((c) => c.l.available === 0 && c.l.toNext <= 2 && c.l.perfumes > 0);
  const gifts = all.filter((c) => (loyalty[c.phone]?.available || 0) > 0).length;

  // رسالة واتساب للزبون برصيده
  const msg = (c) =>
    encodeURIComponent(
      c.l.available > 0
        ? `السلام عليكم ${c.name || ''}، شكراً لثقتكم بدار العطور أندلسي 🌸\nلديكم ${c.l.available} عطر مجاني من برنامج الولاء! مرحباً بكم في المحل لاستلامه.`
        : `السلام عليكم ${c.name || ''}، شكراً لثقتكم بدار العطور أندلسي 🌸\nرصيدكم في برنامج الولاء: ${c.l.progress}/${LOYALTY.every} — بقي ${c.l.toNext} عطور فقط للحصول على عطر مجاني 🎁`
    );

  return (
    <>
      <div className="page-head">
        <h1>الزبائن ونقاط الولاء ({all.length})</h1>
        <a className="btn btn-dark btn-sm" href="/admin/export">⬇ تصدير Excel</a>
      </div>

      <div className="stats">
        <div className="stat gold"><div className="k">زبائن لديهم عطر مجاني الآن</div><div className="v">{gifts}</div><div className="s">كل {LOYALTY.every} عطور = عطر مجاني</div></div>
        <div className="stat"><div className="k">مجموع العطور المجانية المستعملة</div><div className="v">{Object.values(loyalty).reduce((s, l) => s + l.used, 0)}</div></div>
      </div>

      <form className="toolbar panel">
        <input name="q" placeholder="بحث بالاسم أو الهاتف" defaultValue={q} />
        <select name="filter" defaultValue={filter}>
          <option value="">كل الزبائن</option>
          <option value="gift">🎁 لديهم عطر مجاني</option>
          <option value="close">قريبون من المكافأة (بقي 1–2)</option>
        </select>
        <button className="btn btn-light btn-sm">تصفية</button>
      </form>

      <div className="panel table-wrap">
        {list.length === 0 ? <p className="muted">لا يوجد زبائن. يُضاف الزبون تلقائياً عند تسجيل بيع برقم هاتفه.</p> : (
          <table>
            <thead><tr><th>الاسم</th><th>الهاتف</th><th>الطلبات</th><th>المشتريات</th><th>العطور</th><th>التقدم نحو العطر المجاني</th><th>مكافآت</th><th>آخر طلب</th><th></th></tr></thead>
            <tbody>{list.map((c) => (
              <tr key={c.phone} className={c.l.available > 0 ? 'row-gift' : ''}>
                <td>{c.name || '—'}</td>
                <td dir="ltr" style={{ textAlign: 'end' }}>{c.phone}</td>
                <td>{c.orders}</td>
                <td><strong>{money(c.spent)}</strong></td>
                <td>{c.l.perfumes}</td>
                <td><LoyaltyDots value={c.l.progress} small /></td>
                <td>
                  {c.l.available > 0 ? <span className="pill delivered">🎁 {c.l.available} متاح</span> : <span className="muted small">بقي {c.l.toNext}</span>}
                  {c.l.used > 0 && <div className="muted small">استعمل {c.l.used}</div>}
                </td>
                <td>{String(c.last_order).slice(0, 10)}</td>
                <td className="actions">
                  <a className="btn btn-light btn-sm" href={`/admin/orders?q=${encodeURIComponent(c.phone)}`}>طلباته</a>
                  <a className="btn btn-light btn-sm" href={`https://wa.me/${String(c.phone).replace(/\D/g, '')}?text=${msg(c)}`} target="_blank" rel="noreferrer">واتساب برصيده</a>
                </td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
      <p className="muted small">تُحسب العطور (رجالي، نسائي، للجنسين) من الطلبات المؤكدة والمسلَّمة فقط. العطر المجاني لا يُحسب ضمن العشرة التالية. رقم المحل: +{SHOP.whatsappBusiness}</p>
    </>
  );
}
