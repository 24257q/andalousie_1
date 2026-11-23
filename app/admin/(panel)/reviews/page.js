import { query } from '@/lib/db';
import { approveReview, deleteReview } from '../../actions';

export default async function Reviews() {
  const list = await query(
    `SELECT r.*, p.code, p.name AS product FROM reviews r LEFT JOIN products p ON p.id = r.product_id
     ORDER BY r.approved ASC, r.id DESC LIMIT 300`
  );
  const pending = list.filter((r) => !r.approved).length;
  return (
    <>
      <div className="page-head">
        <h1>تقييمات الزبائن</h1>
        {pending > 0 && <span className="pill new">{pending} بانتظار الموافقة</span>}
      </div>
      <p className="muted small">التقييمات الجديدة لا تظهر في الموقع حتى توافق عليها. هذا يحميك من الرسائل المزعجة.</p>
      <div className="panel table-wrap">
        {list.length === 0 ? <p className="muted">لا توجد تقييمات بعد.</p> : (
          <table>
            <thead><tr><th>العطر</th><th>الاسم</th><th>النجوم</th><th>التعليق</th><th>التاريخ</th><th>الحالة</th><th></th></tr></thead>
            <tbody>{list.map((r) => (
              <tr key={r.id}>
                <td><a href={`/p/${String(r.code || '').toLowerCase()}`} target="_blank"><strong>{r.code}</strong> {r.product}</a></td>
                <td>{r.name}</td>
                <td style={{ color: '#f5b301' }}>{'★'.repeat(r.rating)}<span style={{ color: '#ddd' }}>{'★'.repeat(5 - r.rating)}</span></td>
                <td className="wrap" style={{ maxWidth: 320 }}>{r.body || '—'}</td>
                <td>{String(r.created_at).slice(0, 10)}</td>
                <td>{r.approved ? <span className="pill delivered">منشور</span> : <span className="pill new">بانتظار الموافقة</span>}</td>
                <td className="actions">
                  {!r.approved && (
                    <form action={approveReview}><input type="hidden" name="id" value={r.id} /><button className="btn btn-dark btn-sm">نشر</button></form>
                  )}
                  <form action={deleteReview}><input type="hidden" name="id" value={r.id} /><button className="btn btn-danger btn-sm">حذف</button></form>
                </td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
