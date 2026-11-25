import { SITE_URL } from '@/lib/site';
import { getProducts, categoriesOf } from '@/lib/store';

export const dynamic = 'force-dynamic';

// خريطة الموقع لـ Google: الصفحة الرئيسية، الفئات، وكل العطور
export default async function sitemap() {
  const products = await getProducts();
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/collections/all`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    ...categoriesOf(products).map((c) => ({
      url: `${SITE_URL}/collections/${c.id}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: `${SITE_URL}/p/${p.code.toLowerCase()}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.6,
    })),
  ];
}
