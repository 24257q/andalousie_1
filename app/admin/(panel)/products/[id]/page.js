import { notFound } from 'next/navigation';
import { query } from '@/lib/db';
import { deleteProduct } from '../../../actions';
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
          <form action={deleteProduct}>
            <input type="hidden" name="id" value={product.id} />
            <button className="btn btn-danger btn-sm">حذف المنتج</button>
          </form>
        ) : null}
      </div>
      <ProductForm product={product} />
    </>
  );
}
