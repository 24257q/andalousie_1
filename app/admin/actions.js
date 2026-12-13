'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { login, logout, requireAdmin } from '@/lib/auth';
import { run, query } from '@/lib/db';
import { createOrder } from '@/lib/orders';
import { loyaltyFor } from '@/lib/loyalty';
import { syncStock, releaseStock } from '@/lib/stock';
import { CATEGORIES, FAMILIES, STATUSES, normPhone } from '@/lib/config';

const s = (fd, k) => String(fd.get(k) ?? '').trim();
const n = (fd, k) => Math.max(0, Math.floor(Number(fd.get(k)) || 0));

export async function loginAction(_prev, fd) {
  if (await login(s(fd, 'password'))) redirect('/admin');
  return { error: 'كلمة السر غير صحيحة' };
}

export async function logoutAction() {
  await logout();
  redirect('/admin/login');
}

// ---------- المنتجات ----------
export async function saveProduct(_prev, fd) {
  await requireAdmin();
  const id = Number(fd.get('id')) || 0;
  const category = CATEGORIES.some((c) => c.id === s(fd, 'category')) ? s(fd, 'category') : 'men';
  // الأحجام: الحجم الأول يُحفظ أيضاً في size/price/cost
  let sizes = [];
  try { sizes = JSON.parse(s(fd, 'sizes') || '[]'); } catch {}
  sizes = (Array.isArray(sizes) ? sizes : [])
    .map((x) => ({ s: String(x.s || '').trim().slice(0, 20), p: Math.max(0, Math.floor(Number(x.p) || 0)), c: Math.max(0, Math.floor(Number(x.c) || 0)) }))
    .filter((x) => x.s && x.p > 0);
  if (!sizes.length) return { error: 'أضف حجماً واحداً على الأقل بسعر' };
  const values = [
    s(fd, 'code').toUpperCase(),
    s(fd, 'name'),
    s(fd, 'brand'),
    category,
    sizes[0].s,
    sizes[0].p,
    sizes[0].c,
    s(fd, 'description_ar'),
    s(fd, 'description_fr'),
    s(fd, 'image'),
    fd.get('active') ? 1 : 0,
    FAMILIES.some((f) => f.id === s(fd, 'family')) ? s(fd, 'family') : '',
    sizes.length > 1 ? JSON.stringify(sizes) : '',
    s(fd, 'notes_top'),
    s(fd, 'notes_heart'),
    s(fd, 'notes_base'),
    s(fd, 'gallery'),
    s(fd, 'stock') === '' ? null : Math.floor(Number(s(fd, 'stock')) || 0),
  ];
  if (!values[0] || !values[1]) return { error: 'الكود والاسم مطلوبان' };
  const cols = 'code=?, name=?, brand=?, category=?, size=?, price=?, cost=?, description_ar=?, description_fr=?, image=?, active=?, family=?, sizes=?, notes_top=?, notes_heart=?, notes_base=?, gallery=?, stock=?';
  try {
    if (id) {
      await run(`UPDATE products SET ${cols} WHERE id=?`, [...values, id]);
    } else {
      await run(
        `INSERT INTO products (code, name, brand, category, size, price, cost, description_ar, description_fr, image, active, family, sizes, notes_top, notes_heart, notes_base, gallery, stock)
         VALUES (${values.map(() => '?').join(', ')})`,
        values
      );
    }
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) return { error: `الكود ${values[0]} مستعمل لمنتج آخر` };
    throw e;
  }
  revalidatePath('/');
  redirect('/admin/products');
}

// ---------- التقييمات ----------
export async function approveReview(fd) {
  await requireAdmin();
  await run('UPDATE reviews SET approved = 1 WHERE id = ?', [Number(fd.get('id'))]);
  revalidatePath('/', 'layout');
}

export async function deleteReview(fd) {
  await requireAdmin();
  await run('DELETE FROM reviews WHERE id = ?', [Number(fd.get('id'))]);
  revalidatePath('/', 'layout');
}

// منتج له مبيعات لا يُحذف بل يُخفى (حتى تبقى الفواتير ونقاط الولاء صحيحة)
export async function deleteProduct(fd) {
  await requireAdmin();
  const id = Number(fd.get('id'));
  const [sold] = await query('SELECT COUNT(*) AS n FROM order_items WHERE product_id = ?', [id]);
  if (Number(sold.n) > 0) {
    await run('UPDATE products SET active = 0 WHERE id = ?', [id]);
    revalidatePath('/');
    redirect('/admin/products?msg=hidden');
  }
  await run('DELETE FROM products WHERE id = ?', [id]);
  revalidatePath('/');
  redirect('/admin/products?msg=deleted');
}

export async function setProductActive(fd) {
  await requireAdmin();
  await run('UPDATE products SET active = ? WHERE id = ?', [fd.get('active') === '1' ? 1 : 0, Number(fd.get('id'))]);
  revalidatePath('/');
  redirect('/admin/products');
}

// رفع صورة من اللوحة: تُصغَّر في المتصفح ثم تُحفظ في قاعدة البيانات وتُعرض من /img/رقم
const IMAGE_TYPES = ['image/webp', 'image/jpeg', 'image/png'];
export async function uploadImage(dataUrl) {
  await requireAdmin();
  const m = /^data:(image\/[a-z]+);base64,(.+)$/.exec(String(dataUrl || ''));
  if (!m || !IMAGE_TYPES.includes(m[1])) return { error: 'صيغة الصورة غير مدعومة' };
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 1.5 * 1024 * 1024) return { error: 'الصورة كبيرة جداً' };
  const r = await run('INSERT INTO images (mime, data) VALUES (?, ?)', [m[1], buf]);
  return { url: `/img/${Number(r.lastInsertRowid)}` };
}

// ---------- المبيعات والطلبات ----------
export async function createSale(_prev, fd) {
  await requireAdmin();
  let items = [];
  try { items = JSON.parse(s(fd, 'items') || '[]'); } catch {}
  if (!items.length) return { error: 'أضف منتجاً واحداً على الأقل' };
  // عطر مجاني من برنامج الولاء
  let reward = null;
  if (fd.get('use_reward')) {
    const l = await loyaltyFor(s(fd, 'phone'));
    if (!l || l.available < 1) return { error: 'هذا الزبون ليس لديه عطر مجاني متاح' };
    const [id, size] = s(fd, 'reward_key').split('|');
    if (!id) return { error: 'اختر العطر المجاني' };
    reward = { id: Number(id), size: size || '' };
  }
  let order;
  try {
    order = await createOrder({
      source: s(fd, 'source') === 'site' ? 'site' : 'shop',
      status: 'delivered',
      customer_name: s(fd, 'customer_name'),
      phone: s(fd, 'phone'),
      address: s(fd, 'address'),
      delivery: Boolean(fd.get('delivery')),
      payment: s(fd, 'payment'),
      discount: n(fd, 'discount'),
      note: s(fd, 'note'),
      items,
      reward,
    });
  } catch (e) {
    if (e.message === 'reward') return { error: 'العطر المجاني يجب أن يكون عطراً موجوداً في هذه الفاتورة' };
    throw e;
  }
  revalidatePath('/', 'layout');
  redirect(`/admin/invoice/${order.id}`);
}

// رصيد الولاء لرقم هاتف (يُستعمل في نموذج البيع)
export async function getLoyalty(phone) {
  await requireAdmin();
  if (normPhone(phone).length < 11) return null;
  const l = await loyaltyFor(phone);
  const [c] = await query(`SELECT customer_name FROM orders WHERE phone = ? AND customer_name <> '' ORDER BY id DESC LIMIT 1`, [normPhone(phone)]);
  return l ? { ...l, name: c?.customer_name || '' } : null;
}

export async function setOrderStatus(id, status) {
  await requireAdmin();
  if (!STATUSES.some((x) => x.id === status)) return;
  await run('UPDATE orders SET status = ? WHERE id = ?', [status, Number(id)]);
  await syncStock(id);
  revalidatePath('/', 'layout');
}

export async function deleteOrder(fd) {
  await requireAdmin();
  const id = Number(fd.get('id'));
  await releaseStock(id);
  revalidatePath('/', 'layout');
  await run('DELETE FROM order_items WHERE order_id = ?', [id]);
  await run('DELETE FROM orders WHERE id = ?', [id]);
  redirect('/admin/orders');
}
