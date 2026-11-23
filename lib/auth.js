// دخول الأدمين بكلمة سر واحدة (من متغير البيئة ADMIN_PASSWORD)
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const isProd = process.env.NODE_ENV === 'production';
// على جهازك فقط: كلمة السر الافتراضية admin123. بعد النشر يجب تعيين ADMIN_PASSWORD.
const PASSWORD = process.env.ADMIN_PASSWORD || (isProd ? '' : 'admin123');
const SECRET = process.env.AUTH_SECRET || `andalousie:${PASSWORD}`;

const token = () => crypto.createHmac('sha256', SECRET).update(`admin:${PASSWORD}`).digest('hex');

function same(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export const passwordConfigured = () => Boolean(PASSWORD);

export async function isAdmin() {
  if (!PASSWORD) return false;
  const value = (await cookies()).get('admin')?.value;
  return Boolean(value) && same(value, token());
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login');
}

export async function login(password) {
  if (!PASSWORD || !same(password || '', PASSWORD)) return false;
  (await cookies()).set('admin', token(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return true;
}

export async function logout() {
  (await cookies()).delete('admin');
}
