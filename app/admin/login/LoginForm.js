'use client';
import { useActionState } from 'react';
import { loginAction } from '../actions';

export default function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <input type="password" name="password" placeholder="كلمة السر" autoFocus required />
      {state?.error && <p className="error">{state.error}</p>}
      <button className="btn btn-dark" disabled={pending}>{pending ? '…' : 'دخول'}</button>
    </form>
  );
}
