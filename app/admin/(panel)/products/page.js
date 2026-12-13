import { query } from '@/lib/db';
import { money, catLabel } from '@/lib/config';
import Bottle from '@/components/Bottle';

export default async function Products({ searchParams }) {
  const { msg } = await searchParams;
  const products = await query('SELECT * FROM products ORDER BY category, substr(code, 1, 1), CAST(substr(code, 2) AS INTEGER), code');
  const out = products.filter((p) => p.active && p.stock !== null && p.stock <= 0).length;
  const low = products.filter((p) => p.active && p.stock !== null && p.stock > 0 && p.stock <= 3).length;
  return (
    <>
      {msg === 'hidden' && <div className="panel ok-msg">المنتج له مبيعات سابقة، لذلك أُخفي من الموقع بدل حذفه.</div>}
      {msg === 'deleted' && <div className="panel ok-msg">حُذف المنتج.</div>}
      {(out > 0 || low > 0) && <div className="panel" style={{ background: '#fff8e6', borderColor: '#f0d58a' }}>📦 نفد من المخزون: <strong>{out}</strong> · بقي 3 أو أقل: <strong>{low}</strong></div>}
      <div className="page-head">
        <h1>المنتجات ({products.length})</h1>
        <a href="/admin/products/new" className="btn btn-dark btn-sm">＋ منتج جديد</a>
      </div>
      <div className="panel table-wrap">
        <table>
          <thead><tr><th></th><th>الكود</th><th>الاسم</th><th>العطر الأصلي</th><th>الفئة</th><th>الحجم</th><th>سعر البيع</th><th>سعر الشراء</th><th>الربح</th><th>المخزون</th><th>ظاهر</th><th></th></tr></thead>
          <tbody>{products.map((p) => (
            <tr key={p.id} style={{ opacity: p.active ? 1 : 0.5 }}>
              <td><div style={{ width: 34, height: 40, borderRadius: 4, overflow: 'hidden' }}><Bottle product={p} /></div></td>
              <td><strong>{p.code}</strong></td>
              <td>{p.name}</td>
              <td className="muted">{p.brand || '—'}</td>
              <td>{catLabel(p.category)}</td>
              <td>{p.size}</td>
              <td>{money(p.price)}</td>
              <td className="muted">{money(p.cost)}</td>
              <td>{money(p.price - p.cost)}</td>
              <td>{p.stock === null ? <span className="muted">—</span> : <strong style={{ color: p.stock <= 0 ? 'var(--danger)' : p.stock <= 3 ? '#b7791f' : 'inherit' }}>{p.stock <= 0 ? 'نفد' : p.stock}</strong>}</td>
              <td>{p.active ? '✓' : '✕'}</td>
              <td><a className="btn btn-light btn-sm" href={`/admin/products/${p.id}`}>تعديل</a></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
