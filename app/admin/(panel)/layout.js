import { requireAdmin } from '@/lib/auth';
import { logoutAction } from '../actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'لوحة التحكم | Andalousie' };

export default async function PanelLayout({ children }) {
  await requireAdmin();
  return (
    <div className="admin" dir="rtl">
      <nav className="side">
        <div className="side-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" className="logo-mark on-dark" style={{ height: 34 }} />
          <div className="logo-main">ANDALOUSIE</div>
        </div>
        <a href="/admin">📊 التقارير</a>
        <a href="/admin/new-sale" className="new-sale">＋ تسجيل بيع</a>
        <a href="/admin/orders">🧾 الطلبات والمبيعات</a>
        <a href="/admin/products">🧴 المنتجات</a>
        <a href="/admin/customers">👥 الزبائن</a>
        <a href="/admin/reviews">⭐ التقييمات</a>
        <a href="/admin/images">🖼️ صور حقيقية</a>
        <a href="/admin/whatsapp">💬 الرد الآلي</a>
        <a href="/" target="_blank">🌐 عرض الموقع</a>
        <form action={logoutAction} className="bottom">
          <button>↩ خروج</button>
        </form>
      </nav>
      <main className="main">{children}</main>
    </div>
  );
}
