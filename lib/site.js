// رابط الموقع (لمعاينة الروابط و sitemap)
// بعد شراء عنوان خاص (مثل andalousie.mr) ضعه في متغير البيئة NEXT_PUBLIC_SITE_URL على Vercel
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : 'http://localhost:3000')
).replace(/\/$/, '');
