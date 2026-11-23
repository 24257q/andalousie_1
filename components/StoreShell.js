// الإطار المشترك لكل صفحات المتجر: الهيدر، الفوتر، السلة، العرض السريع
import { Providers } from './Providers';
import Header from './Header';
import QuickView from './QuickView';
import CartDrawer from './CartDrawer';
import { Features, Footer, MobileBar } from './Footer';
import { categoriesOf } from '@/lib/store';

export default function StoreShell({ lang, products, children }) {
  return (
    <Providers lang={lang} categories={categoriesOf(products)}>
      <Header products={products} />
      <main>
        {children}
        <Features />
      </main>
      <Footer />
      <MobileBar />
      <QuickView />
      <CartDrawer />
    </Providers>
  );
}
