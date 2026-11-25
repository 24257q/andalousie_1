import { query } from '@/lib/db';
import { money, catLabel } from '@/lib/config';
import Bottle from '@/components/Bottle';

export default async function Products() {
  const products = await query('SELECT * FROM products ORDER BY category, substr(code, 1, 1), CAST(substr(code, 2) AS INTEGER), code');
  return (
    <>
      <div className="page-head">
        <h1>المنتجات ({products.length})</h1>
        <a href="/admin/products/new" className="btn btn-dark btn-sm">＋ منتج جديد</a>
      </div>
      <div className="panel table-wrap">
        <table>
          <thead><tr><th></th><th>الكود</th><th>الاسم</th><th>العطر الأصلي</th><th>الفئة</th><th>الحجم</th><th>سعر البيع</th><th>سعر الشراء</th><th>الربح</th><th>ظاهر</th><th></th></tr></thead>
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
              <td>{p.active ? '✓' : '✕'}</td>
              <td><a className="btn btn-light btn-sm" href={`/admin/products/${p.id}`}>تعديل</a></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
