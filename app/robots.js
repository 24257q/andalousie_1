import { SITE_URL } from '@/lib/site';

// Google: يفهرس المتجر فقط، وليس لوحة الأدمين ولا الـ API
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
