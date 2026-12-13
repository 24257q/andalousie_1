'use client';
import { useState } from 'react';
import { tryBot } from './actions';

export function Tester() {
  const [chat, setChat] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim() || busy) return;
    const next = [...chat, { role: 'customer', body: text.trim() }];
    setChat(next);
    setText('');
    setBusy(true);
    setError('');
    const out = await tryBot(next);
    setBusy(false);
    if (out.error) return setError(out.error);
    setChat([...next, { role: 'bot', body: out.reply, handoff: out.handoff, reason: out.reason }]);
  };

  return (
    <div className="panel" style={{ maxWidth: 640 }}>
      <div style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
        {chat.map((m, i) => (
          <div key={i} style={{ justifySelf: m.role === 'bot' ? 'start' : 'end', maxWidth: '85%' }}>
            <div style={{ whiteSpace: 'pre-wrap', padding: '8px 12px', borderRadius: 10, background: m.role === 'bot' ? '#f1efe9' : '#dcf8c6' }}>
              {m.body || '(بدون نص)'}
            </div>
            {m.handoff && <div className="muted small">تحويل لبابو: {m.reason}</div>}
          </div>
        ))}
        {busy && <div className="muted small">يكتب...</div>}
        {error && <div className="small" style={{ color: '#b00020' }}>{error}</div>}
      </div>
      <form onSubmit={send} style={{ display: 'flex', gap: 8 }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب كزبون، مثلاً: هل عندكم M07؟" style={{ flex: 1 }} />
        <button className="btn btn-dark" disabled={busy}>إرسال</button>
        <button type="button" className="btn btn-light" onClick={() => setChat([])}>مسح</button>
      </form>
    </div>
  );
}
