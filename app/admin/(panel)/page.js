import { summary, bySource, topProducts, daily, today, dayRange, monthRange, validMonth } from '@/lib/reports';
import { query } from '@/lib/db';
import { money } from '@/lib/config';

export default async function Dashboard({ searchParams }) {
  const month = validMonth((await searchParams).month);
  const mRange = monthRange(month);
  const [day, mon, sources, top, days, [pending]] = await Promise.all([
    summary(dayRange(today())),
    summary(mRange),
    bySource(mRange),
    topProducts(mRange),
    daily(mRange),
    query(`SELECT COUNT(*) AS n FROM orders WHERE status = 'new'`),
  ]);
  const maxDay = Math.max(1, ...days.map((d) => Number(d.sales)));
  const src = (k) => sources.find((x) => x.source === k) || { orders: 0, sales: 0 };

  return (
    <>
      <div className="page-head">
        <h1>التقارير</h1>
        <form className="toolbar">
          <input type="month" name="month" defaultValue={month} />
          <button className="btn btn-light btn-sm">عرض</button>
          <a className="btn btn-dark btn-sm" href={`/admin/export?month=${month}`}>⬇ تصدير Excel</a>
        </form>
      </div>

      {Number(pending.n) > 0 && (
        <a href="/admin/orders?status=new" className="panel" style={{ display: 'block', background: '#fff8e6', borderColor: '#f0d58a' }}>
          🔔 لديك <strong>{pending.n}</strong> طلب جديد من الموقع بانتظار التأكيد ←
        </a>
      )}

      <h2 style={{ fontSize: '1rem', margin: '0 0 10px' }}>اليوم ({today()})</h2>
      <div className="stats">
        <div className="stat gold"><div className="k">مبيعات اليوم</div><div className="v">{money(day.sales)}</div><div className="s">{day.orders} عملية · {day.units} قطعة</div></div>
        <div className="stat"><div className="k">ربح اليوم</div><div className="v">{money(day.profit)}</div></div>
      </div>

      <h2 style={{ fontSize: '1rem', margin: '0 0 10px' }}>الشهر ({month})</h2>
      <div className="stats">
        <div className="stat gold"><div className="k">مبيعات الشهر</div><div className="v">{money(mon.sales)}</div><div className="s">{mon.orders} عملية · {mon.units} قطعة</div></div>
        <div className="stat"><div className="k">ربح الشهر</div><div className="v">{money(mon.profit)}</div><div className="s">المبيعات − سعر الشراء − التخفيضات</div></div>
        <div className="stat"><div className="k">مبيعات المحل</div><div className="v">{money(src('shop').sales)}</div><div className="s">{src('shop').orders} عملية</div></div>
        <div className="stat"><div className="k">مبيعات الموقع</div><div className="v">{money(src('site').sales)}</div><div className="s">{src('site').orders} طلب</div></div>
        <div className="stat"><div className="k">رسوم التوصيل</div><div className="v">{money(mon.delivery)}</div><div className="s">غير محسوبة في الربح</div></div>
      </div>

      <div className="two-col">
        <div className="panel">
          <h2>العطور الأكثر مبيعاً</h2>
          {top.length === 0 ? <p className="muted">لا توجد مبيعات بعد</p> : (
            <div className="table-wrap"><table>
              <thead><tr><th>الكود</th><th>العطر</th><th>الكمية</th><th>المبيعات</th><th>الربح</th></tr></thead>
              <tbody>{top.map((p) => (
                <tr key={p.code}><td><strong>{p.code}</strong></td><td>{p.name}</td><td>{p.qty}</td><td>{money(p.revenue)}</td><td>{money(p.profit)}</td></tr>
              ))}</tbody>
            </table></div>
          )}
        </div>

        <div className="panel">
          <h2>المبيعات اليومية</h2>
          {days.length === 0 ? <p className="muted">لا توجد مبيعات بعد</p> : (
            <div className="table-wrap"><table>
              <thead><tr><th>اليوم</th><th>عمليات</th><th>المبيعات</th><th style={{ width: '40%' }}></th></tr></thead>
              <tbody>{days.map((d) => (
                <tr key={d.day}><td>{d.day}</td><td>{d.orders}</td><td>{money(d.sales)}</td>
                  <td><div className="bar" style={{ width: `${(Number(d.sales) / maxDay) * 100}%` }} /></td></tr>
              ))}</tbody>
            </table></div>
          )}
        </div>
      </div>
      <p className="muted small">* التقارير تحسب فقط الطلبات «المؤكدة» و«المسلَّمة». الطلبات الجديدة من الموقع لا تُحسب حتى تؤكدها.</p>
    </>
  );
}
