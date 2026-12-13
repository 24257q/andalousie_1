import { query } from '@/lib/db';

// الصور المرفوعة من لوحة الأدمين
export async function GET(_req, { params }) {
  const id = Number((await params).id);
  if (!id) return new Response('Not found', { status: 404 });
  const [img] = await query('SELECT mime, data FROM images WHERE id = ?', [id]);
  if (!img) return new Response('Not found', { status: 404 });
  return new Response(img.data, {
    headers: { 'Content-Type': img.mime, 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
}
