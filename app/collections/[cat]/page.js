import { notFound } from 'next/navigation';
import { getLang, getProducts } from '@/lib/store';
import { CATEGORIES, FAMILIES } from '@/lib/config';
import StoreShell from '@/components/StoreShell';
import Collection from '@/components/Collection';

export const dynamic = 'force-dynamic';

export default async function CollectionPage({ params, searchParams }) {
  const { cat } = await params;
  const { family } = await searchParams;
  if (cat !== 'all' && !CATEGORIES.some((c) => c.id === cat)) notFound();
  const fam = FAMILIES.some((f) => f.id === family) ? family : null;
  const [lang, products] = await Promise.all([getLang(), getProducts()]);
  return (
    <StoreShell lang={lang} products={products}>
      <Collection products={products} cat={cat} family={fam} />
    </StoreShell>
  );
}
