import { getPromo } from '@/lib/promo';

export const dynamic = 'force-dynamic';

// حالة عرض 28 نوفمبر (كم مكاناً بقي وبأي سعر)
export async function GET() {
  try {
    return Response.json(await getPromo());
  } catch {
    return Response.json({ active: false });
  }
}
