import { notFound } from 'next/navigation';
import { query } from '@/lib/db';
import { deleteProduct, setProductActive } from '../../../actions';
import ConfirmButton from '../../../ConfirmButton';
import ProductForm from './ProductForm';

export default async function EditProduct({ params }) {
  const { id } = await params;
  let product = { id: 0, code: '', name: '', brand: '', category: 'men', family: '', size: '50ml', price: 0, cost: 0, description_ar: '', description_fr: '', image: '', active: 1 };
  if (id !== 'new') {
    [product] = await query('SELECT * FROM products WHERE id = ?', [Number(id)]);
    if (!product) notFound();
  }
  return (
    <>
      <div className="page-head">
        <h1>{product.id ? `تعديل ${product.code}` : 'منتج جديد'}</h1>
        {product.id ? (
          <div className="toolbar">
            <form action={setProductActive}>
              <input type="hidden" name="id" value={product.id} />
              <input type="hidden" name="active" value={product.active ? '0' : '1'} />
              <ConfirmButton className="btn btn-light btn-sm" message={product.active ? `إخفاء ${product.code} من الموقع؟ يبقى في اللوحة والفواتير.` : `إظهار ${product.code} في الموقع؟`}>
                {product.active ? 'إخفاء من الموقع' : 'إظهار في الموقع'}
              </ConfirmButton>
            </form>
            <form action={deleteProduct}>
              <input type="hidden" name="id" value={product.id} />
              <ConfirmButton className="btn btn-danger btn-sm" message={`حذف ${product.code} نهائياً؟ إذا كان له مبيعات سابقة سيُخفى فقط ولن يُحذف.`}>حذف المنتج</ConfirmButton>
            </form>
          </div>
        ) : null}
      </div>
      <ProductForm product={product} />
    </>
  );
}
