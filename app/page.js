import { getLang, getProducts, getBestIds } from '@/lib/store';
import StoreShell from '@/components/StoreShell';
import Hero from '@/components/Hero';
import { Families, Products, BestSellers } from '@/components/Shop';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [lang, products, bestIds] = await Promise.all([getLang(), getProducts(), getBestIds()]);
  return (
    <StoreShell lang={lang} products={products}>
      <Hero />
      <Families products={products} />
      <Products products={products} />
      <BestSellers products={products} bestIds={bestIds} />
    </StoreShell>
  );
}
