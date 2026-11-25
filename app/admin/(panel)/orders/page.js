import { query } from '@/lib/db';
import { money, payLabel, STATUSES } from '@/lib/config';
import { monthRange } from '@/lib/reports';
import StatusSelect from './StatusSelect';

export default async function Orders({ searchParams }) {
  const sp = await searchParams;
  const where = [];
  const args = [];
  if (STATUSES.some((s) => s.id === sp.status)) { where.push('status = ?'); args.push(sp.status); }
  if (sp.source === 'shop' || sp.source === 'site') { where.push('source = ?'); args.push(sp.source); }
  if (/^\d{4}-\d{2}$/.test(sp.month || '')) {
    const [a, b] = monthRange(sp.month);
    where.push('created_at >= ? AND created_at < ?'); args.push(a, b);
  }
  if (sp.q) { where.push('(phone LIKE ? OR customer_name LIKE ? OR CAST(id AS TEXT) = ?)'); args.push(`%${sp.q}%`, `%${sp.q}%`, sp.q); }

  const orders = await query(
    `SELECT o.*, (SELECT GROUP_CONCAT(code || '×' || qty, '، ') FROM order_items WHERE order_id = o.id) AS summary
     FROM orders o ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
     ORDER BY id DESC LIMIT 300`,
    args
  );

  return (
    <>
      <div className="page-head">
        <h1>الطلبات والمبيعات</h1>
        <a href="/admin/new-sale" className="btn btn-dark btn-sm">＋ تسجيل بيع</a>
      </div>
      <form className="toolbar panel">
        <input name="q" placeholder="بحث: هاتف، اسم، رقم الطلب" defaultValue={sp.q || ''} />
        <select name="status" defaultValue={sp.status || ''}>
          <option value="">كل الحالات</option>
          {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.ar}</option>)}
        </select>
        <select name="source" defaultValue={sp.source || ''}>
          <option value="">المحل + الموقع</option>
          <option value="shop">المحل</option>
          <option value="site">الموقع</option>
        </select>
        <input type="month" name="month" defaultValue={sp.month || ''} />
        <button className="btn btn-light btn-sm">تصفية</button>
        <a className="btn btn-dark btn-sm" href={`/admin/export${sp.month ? `?month=${sp.month}` : ''}`}>⬇ Excel</a>
      </form>

      <div className="panel table-wrap">
        {orders.length === 0 ? <p className="muted">لا توجد طلبات</p> : (
          <table>
            <thead><tr><th>#</th><th>التاريخ</th><th>المصدر</th><th>الزبون</th><th>المنتجات</th><th>الدفع</th><th>المجموع</th><th>الحالة</th><th></th></tr></thead>
            <tbody>{orders.map((o) => (
              <tr key={o.id}>
                <td><strong>{o.id}</strong></td>
                <td>{o.created_at.slice(0, 16)}</td>
                <td><span className={`pill ${o.source}`}>{o.source === 'shop' ? 'المحل' : 'الموقع'}</span></td>
                <td>{o.customer_name || '—'}<div className="muted small" dir="ltr">{o.phone}</div></td>
                <td className="wrap" style={{ maxWidth: 220 }}>{o.summary}</td>
                <td>{payLabel(o.payment)}{o.delivery ? <div className="muted small">🚚 توصيل</div> : null}</td>
                <td><strong>{money(o.total)}</strong>{o.promo_value > 0 ? <div className="muted small">🇲🇷 عرض {money(o.promo_price)}</div> : null}</td>
                <td><StatusSelect id={o.id} status={o.status} /></td>
                <td><a className="btn btn-light btn-sm" href={`/admin/invoice/${o.id}`}>🖨 فاتورة</a></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
