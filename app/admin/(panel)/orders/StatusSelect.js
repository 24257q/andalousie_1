'use client';
import { useTransition } from 'react';
import { setOrderStatus } from '../../actions';
import { STATUSES } from '@/lib/config';

export default function StatusSelect({ id, status }) {
  const [pending, start] = useTransition();
  return (
    <select
      className={`pill ${status}`}
      style={{ width: 'auto', border: 0, opacity: pending ? 0.5 : 1 }}
      defaultValue={status}
      disabled={pending}
      onChange={(e) => start(() => setOrderStatus(id, e.target.value))}
    >
      {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.ar}</option>)}
    </select>
  );
}
