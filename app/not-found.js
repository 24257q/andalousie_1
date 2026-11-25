import { getLang, getProducts } from '@/lib/store';
import { isNewProduct } from '@/lib/config';
import { T } from '@/lib/i18n';
import StoreShell from '@/components/StoreShell';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

// صفحة "غير موجود" بتصميم المحل، مع اقتراح العطور الجديدة
export default async function NotFound() {
  const [lang, products] = await Promise.all([getLang(), getProducts()]);
  const t = T[lang];
  const picks = [...products.filter(isNewProduct), ...products.filter((p) => !isNewProduct(p))].slice(0, 4);
  return (
    <StoreShell lang={lang} products={products}>
      <section className="section container nf">
        <p className="nf-code">404</p>
        <h1 className="nf-title">{t.notFoundTitle}</h1>
        <p className="nf-text">{t.notFoundText}</p>
        <div className="nf-actions">
          <a className="btn-solid" href="/">{t.home}</a>
          <a className="btn-outline-dark" href="/collections/all">{t.allProducts}</a>
        </div>
      </section>
      {picks.length > 0 && (
        <section className="section container">
          <h2 className="section-title">{t.notFoundPicks}</h2>
          <div className="pgrid">{picks.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}
    </StoreShell>
  );
}
