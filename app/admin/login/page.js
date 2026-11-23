import { redirect } from 'next/navigation';
import { isAdmin, passwordConfigured } from '@/lib/auth';
import LoginForm from './LoginForm';

export const metadata = { title: 'دخول الأدمين' };

export default async function LoginPage() {
  if (await isAdmin()) redirect('/admin');
  return (
    <div className="login-wrap" dir="rtl">
      <div className="login-box">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" className="logo-mark big" style={{ margin: '0 auto' }} />
        <div className="logo-main">ANDALOUSIE</div>
        <p className="muted">لوحة التحكم</p>
        {passwordConfigured() ? (
          <LoginForm />
        ) : (
          <p className="error">لم يتم تعيين كلمة السر. أضف المتغير ADMIN_PASSWORD في إعدادات Vercel.</p>
        )}
        <a href="/" className="muted small">← العودة إلى الموقع</a>
      </div>
    </div>
  );
}
