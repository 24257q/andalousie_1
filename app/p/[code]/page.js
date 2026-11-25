import { notFound } from 'next/navigation';
import { query } from '@/lib/db';
import { getLang, getProducts } from '@/lib/store';
import StoreShell from '@/components/StoreShell';
import ProductPage from '@/components/ProductPage';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { code } = await params;
  const [p] = await query('SELECT code, name, brand, image, description_ar FROM products WHERE lower(code) = lower(?)', [code]);
  if (!p) return {};
  const title = `${p.code} ${p.name}${p.brand ? ` — ${p.brand}` : ''} | Andalousie`;
  // عند مشاركة رابط العطر في واتساب تظهر صورته
  const images = p.image ? [{ url: p.image, width: 800, height: 1000, alt: p.name }] : undefined;
  return {
    title,
    description: p.description_ar || undefined,
    openGraph: { type: 'website', siteName: 'Andalousie Parfums', title, description: p.description_ar || undefined, images },
    twitter: { card: 'summary_large_image', title, images: images?.map((i) => i.url) },
  };
}

export default async function Product({ params }) {
  const { code } = await params;
  const [lang, products] = await Promise.all([getLang(), getProducts()]);
  const p = products.find((x) => x.code.toLowerCase() === String(code).toLowerCase());
  if (!p) notFound();
  const reviews = await query('SELECT id, name, rating, body, created_at FROM reviews WHERE product_id = ? AND approved = 1 ORDER BY id DESC', [p.id]);
  // منتجات مشابهة: نفس العائلة أولاً ثم نفس الفئة
  const related = [
    ...products.filter((x) => x.id !== p.id && x.family === p.family && x.category === p.category),
    ...products.filter((x) => x.id !== p.id && x.category === p.category && x.family !== p.family),
  ].slice(0, 4);

  return (
    <StoreShell lang={lang} products={products}>
      <ProductPage p={p} related={related} reviews={reviews} />
    </StoreShell>
  );
}
