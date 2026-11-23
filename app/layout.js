import { cookies } from 'next/headers';
import './globals.css';

export const metadata = {
  title: 'دار العطور أندلسي | Andalousie Parfums',
  description: 'عطور مستوحاة من أشهر الدور العالمية — Parfums inspirés des grandes maisons. Nouakchott.',
  icons: { icon: '/icon.svg' },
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
