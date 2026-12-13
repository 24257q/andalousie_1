'use client';
import { useState } from 'react';
import { uploadImage } from '../../../actions';

// تصغير الصورة في المتصفح إلى webp (أقصى ضلع 1200px) حتى يبقى حجمها صغيراً
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
  for (const q of [0.82, 0.7, 0.55]) {
    const url = canvas.toDataURL('image/webp', q);
    if (url.length < 900_000) return url;
  }
  return canvas.toDataURL('image/jpeg', 0.6);
}

export default function ImageUpload({ onDone, label }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function pick(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const r = await uploadImage(await shrink(file));
      if (r.error) setError(r.error);
      else onDone(r.url);
    } catch {
      setError('تعذر رفع الصورة');
    }
    setBusy(false);
  }
  return (
    <span className="upload">
      <label className="btn btn-light btn-sm">
        {busy ? 'جاري الرفع…' : label}
        <input type="file" accept="image/*" onChange={pick} disabled={busy} hidden />
      </label>
      {error && <span className="error small">{error}</span>}
    </span>
  );
}
