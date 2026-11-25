import { cookies } from 'next/headers';
import './globals.css';

import { SITE_URL } from '@/lib/site';

const TITLE = 'دار العطور أندلسي | Andalousie Parfums';
const DESCRIPTION = 'عطور مستوحاة من أشهر الدور العالمية — Parfums inspirés des grandes maisons. Nouakchott.';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  icons: { icon: '/icon.svg' },
  // معاينة الرابط في واتساب وفيسبوك (الصورة: app/opengraph-image.jpg)
  openGraph: {
    type: 'website',
    siteName: 'Andalousie Parfums',
    title: TITLE,
    description: DESCRIPTION,
    locale: 'ar_MR',
    alternateLocale: ['fr_FR'],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

export const viewport = { themeColor: '#ffffff' };

export default async function RootLayout({ children }) {
  const lang = (await cookies()).get('lang')?.value === 'fr' ? 'fr' : 'ar';
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
