import { query, run } from '@/lib/db';

// تقييم جديد من زبون — يُحفظ بحالة "بانتظار الموافقة" ولا يظهر حتى يوافق عليه الأدمين
export async function POST(req) {
  try {
    const b = await req.json();
    const productId = Number(b.product_id);
    const rating = Math.round(Number(b.rating));
    const name = String(b.name || '').trim().slice(0, 60);
    const body = String(b.body || '').trim().slice(0, 600);
    if (!productId || !name || rating < 1 || rating > 5) return Response.json({ error: 'invalid' }, { status: 400 });
    const [p] = await query('SELECT id FROM products WHERE id = ?', [productId]);
    if (!p) return Response.json({ error: 'invalid' }, { status: 400 });
    await run('INSERT INTO reviews (product_id, name, rating, body, approved) VALUES (?, ?, ?, ?, 0)', [productId, name, rating, body]);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'server' }, { status: 500 });
  }
}
