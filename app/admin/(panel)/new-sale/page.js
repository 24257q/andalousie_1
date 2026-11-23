import { query } from '@/lib/db';
import { sizesOf } from '@/lib/product';
import SaleForm from './SaleForm';

export default async function NewSale() {
  const rows = await query('SELECT id, code, name, category, size, price, cost, sizes FROM products ORDER BY code');
  // كل حجم يظهر كخيار مستقل بسعره
  const products = rows.flatMap((p) => sizesOf(p).map((v) => ({ key: `${p.id}|${v.s}`, id: p.id, code: p.code, name: p.name, category: p.category, size: v.s, price: v.p })));
  return (
    <>
      <div className="page-head"><h1>تسجيل عملية بيع</h1></div>
      <SaleForm products={products} />
    </>
  );
}
