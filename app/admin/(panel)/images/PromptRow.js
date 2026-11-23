'use client';
import { useState } from 'react';
import { PhotoOr } from '@/components/Bits';

export function PromptRow({ src, file, title, sub, prompt, round }) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      const t = document.createElement('textarea');
      t.value = prompt;
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="prompt-row">
      <span className={round ? 'pr-thumb round' : 'pr-thumb'}>
        <PhotoOr src={src} alt={file} fallback={<span className="pr-missing">✗</span>} />
      </span>
      <div className="pr-info">
        <strong>{title}</strong>
        <span className="muted small" dir="ltr">{file}.png {sub ? `· ${sub}` : ''}</span>
        {open && <p className="pr-text" dir="ltr">{prompt}</p>}
      </div>
      <div className="pr-actions">
        <button type="button" className="btn btn-light btn-sm" onClick={() => setOpen(!open)}>{open ? 'إخفاء' : 'عرض'}</button>
        <button type="button" className="btn btn-dark btn-sm" onClick={copy}>{copied ? '✓ نُسخ' : 'نسخ'}</button>
      </div>
    </div>
  );
}
