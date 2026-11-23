import { createOrder } from '@/lib/orders';

// يستقبل طلبات الزبائن من الموقع ويحفظها بحالة "جديد"
export async function POST(req) {
  try {
    const body = await req.json();
    if (!String(body.customer_name || '').trim() || !String(body.phone || '').trim()) {
      return Response.json({ error: 'missing' }, { status: 400 });
    }
    const order = await createOrder({ ...body, source: 'site', status: 'new', discount: 0 });
    return Response.json({ id: order.id, total: order.total });
  } catch (e) {
    return Response.json({ error: e.message === 'empty' ? 'empty' : 'server' }, { status: e.message === 'empty' ? 400 : 500 });
  }
}
