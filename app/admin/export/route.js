import ExcelJS from 'exceljs';
import { isAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { monthRange, customers } from '@/lib/reports';
import { payLabel, statusLabel, catLabel } from '@/lib/config';

export const dynamic = 'force-dynamic';

// تصدير ملف Excel: الطلبات + تفاصيل المبيعات + الزبائن + المنتجات
export async function GET(req) {
  if (!(await isAdmin())) return new Response('Unauthorized', { status: 401 });

  const month = new URL(req.url).searchParams.get('month');
  const hasMonth = /^\d{4}-\d{2}$/.test(month || '');
  const [a, b] = hasMonth ? monthRange(month) : ['0000', '9999'];

  const [orders, items, custs, products] = await Promise.all([
    query('SELECT * FROM orders WHERE created_at >= ? AND created_at < ? ORDER BY id', [a, b]),
    query(
      `SELECT i.*, o.created_at, o.source, o.status FROM order_items i JOIN orders o ON o.id = i.order_id
       WHERE o.created_at >= ? AND o.created_at < ? ORDER BY i.order_id`,
      [a, b]
    ),
    customers(),
    query('SELECT * FROM products ORDER BY category, code'),
  ]);

  const wb = new ExcelJS.Workbook();
  const sheet = (name, columns, rows) => {
    const ws = wb.addWorksheet(name, { views: [{ rightToLeft: true, state: 'frozen', ySplit: 1 }] });
    ws.columns = columns.map(([header, key, width = 14]) => ({ header, key, width }));
    ws.getRow(1).font = { bold: true };
    rows.forEach((r) => ws.addRow(r));
  };

  sheet('الطلبات', [
    ['رقم', 'id', 8], ['التاريخ', 'created_at', 18], ['المصدر', 'source'], ['الحالة', 'status'],
    ['الزبون', 'customer_name', 20], ['الهاتف', 'phone', 16], ['العنوان', 'address', 24], ['الدفع', 'payment', 18],
    ['المجموع الفرعي', 'subtotal'], ['تخفيض', 'discount'], ['التوصيل', 'delivery_fee'], ['المجموع', 'total'], ['ملاحظة', 'note', 24],
  ], orders.map((o) => ({ ...o, source: o.source === 'shop' ? 'المحل' : 'الموقع', status: statusLabel(o.status), payment: payLabel(o.payment) })));

  sheet('تفاصيل المبيعات', [
    ['رقم الطلب', 'order_id', 10], ['التاريخ', 'created_at', 18], ['المصدر', 'source'], ['الحالة', 'status'],
    ['الكود', 'code', 10], ['المنتج', 'name', 22], ['الكمية', 'qty', 8], ['سعر البيع', 'price'], ['سعر الشراء', 'cost'],
    ['المجموع', 'line_total'], ['الربح', 'profit'],
  ], items.map((i) => ({
    ...i, source: i.source === 'shop' ? 'المحل' : 'الموقع', status: statusLabel(i.status),
    line_total: i.price * i.qty, profit: (i.price - i.cost) * i.qty,
  })));

  sheet('الزبائن', [
    ['الاسم', 'name', 22], ['الهاتف', 'phone', 16], ['عدد الطلبات', 'orders', 12], ['مجموع المشتريات', 'spent', 16], ['آخر طلب', 'last_order', 18],
  ], custs);

  sheet('المنتجات', [
    ['الكود', 'code', 10], ['الاسم', 'name', 22], ['العطر الأصلي', 'brand', 22], ['الفئة', 'category'], ['الحجم', 'size', 10],
    ['سعر البيع', 'price'], ['سعر الشراء', 'cost'], ['ظاهر', 'active', 8],
  ], products.map((p) => ({ ...p, category: catLabel(p.category), active: p.active ? 'نعم' : 'لا' })));

  const buf = await wb.xlsx.writeBuffer();
  const file = `andalousie-${hasMonth ? month : 'all'}.xlsx`;
  return new Response(buf, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${file}"`,
    },
  });
}
