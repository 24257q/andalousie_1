'use client';
import { useActionState, useState } from 'react';
import { saveProduct } from '../../../actions';
import { CATEGORIES, FAMILIES } from '@/lib/config';
import { sizesOf } from '@/lib/product';
import { parseNotes } from '@/lib/ingredients';
import ImageUpload from './ImageUpload';

function NotesPreview({ text }) {
  const list = parseNotes(text);
  if (!list.length) return null;
  return (
    <div className="notes-preview">
      {list.map((n) => (
        <span key={n.id} className="np" style={{ background: n.c }} title={n.fr}>{n.e} {n.ar}</span>
      ))}
    </div>
  );
}

export default function ProductForm({ product: p }) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const [sizes, setSizes] = useState(sizesOf(p).map((x) => ({ s: x.s || '50ml', p: x.p, c: x.c })));
  const [notes, setNotes] = useState({ top: p.notes_top || '', heart: p.notes_heart || '', base: p.notes_base || '' });
  const [image, setImage] = useState(p.image || '');
  const [gallery, setGallery] = useState(p.gallery || '');
  const setRow = (i, k, v) => setSizes(sizes.map((r, j) => (j === i ? { ...r, [k]: v } : r)));

  return (
    <form action={action} className="panel">
      <input type="hidden" name="id" value={p.id} />
      <input type="hidden" name="sizes" value={JSON.stringify(sizes.map((r) => ({ s: String(r.s).trim(), p: Number(r.p) || 0, c: Number(r.c) || 0 })))} />

      <h2>المعلومات الأساسية</h2>
      <div className="form-grid">
        <label className="field"><span>الكود (مثال: M01)</span><input name="code" defaultValue={p.code} required dir="ltr" /></label>
        <label className="field"><span>اسم العطر (مثال: Sauvage)</span><input name="name" defaultValue={p.name} required dir="ltr" /></label>
        <label className="field"><span>العطر الأصلي / الماركة (مثال: Dior) — فارغ لعطورك الخاصة</span><input name="brand" defaultValue={p.brand} dir="ltr" /></label>
        <label className="field"><span>الفئة</span>
          <select name="category" defaultValue={p.category}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.ar} ({c.prefix})</option>)}</select>
        </label>
        <label className="field"><span>العائلة العطرية</span>
          <select name="family" defaultValue={p.family || ''}>
            <option value="">— بدون —</option>
            {FAMILIES.map((f) => <option key={f.id} value={f.id}>{f.ar}</option>)}
          </select>
        </label>
        <label className="field"><span>الكمية في المخزون (اتركها فارغة إذا لا تريد تتبعها)</span><input type="number" name="stock" defaultValue={p.stock ?? ''} placeholder="مثال: 12" /></label>
        <label className="field check" style={{ alignSelf: 'end' }}><input type="checkbox" name="active" defaultChecked={Boolean(p.active)} /><span>ظاهر في الموقع</span></label>
      </div>

      <h2 style={{ marginTop: 24 }}>الأحجام والأسعار</h2>
      <p className="muted small" style={{ marginTop: -6 }}>أضف حجماً واحداً أو أكثر. إذا كان هناك أكثر من حجم يختار الزبون الحجم في صفحة العطر.</p>
      <div className="sizes-editor">
        <div className="sizes-head"><span>الحجم</span><span>سعر البيع (MRU)</span><span>سعر الشراء (MRU)</span><span></span></div>
        {sizes.map((r, i) => (
          <div key={i} className="sizes-row">
            <input value={r.s} onChange={(e) => setRow(i, 's', e.target.value)} dir="ltr" placeholder="50ml" />
            <input type="number" min="0" value={r.p} onChange={(e) => setRow(i, 'p', e.target.value)} />
            <input type="number" min="0" value={r.c} onChange={(e) => setRow(i, 'c', e.target.value)} />
            <button type="button" className="btn btn-light btn-sm" onClick={() => setSizes(sizes.length > 1 ? sizes.filter((_, j) => j !== i) : sizes)} disabled={sizes.length === 1}>✕</button>
          </div>
        ))}
        <button type="button" className="btn btn-light btn-sm" onClick={() => setSizes([...sizes, { s: '', p: 0, c: 0 }])}>＋ حجم آخر</button>
      </div>

      <h2 style={{ marginTop: 24 }}>المكونات العطرية</h2>
      <p className="muted small" style={{ marginTop: -6 }}>اكتب المكونات مفصولة بفاصلة، بالعربية (مثال: البرغموت، الفلفل) أو بالإنجليزية (bergamot, pepper). تظهر كدوائر في صفحة العطر.</p>
      <div className="form-grid">
        {[['top', 'notes_top', 'النوتات العليا'], ['heart', 'notes_heart', 'النوتات المتوسطة'], ['base', 'notes_base', 'النوتات الأساسية']].map(([k, name, label]) => (
          <label key={k} className="field">
            <span>{label}</span>
            <input name={name} value={notes[k]} onChange={(e) => setNotes({ ...notes, [k]: e.target.value })} />
            <NotesPreview text={notes[k]} />
          </label>
        ))}
      </div>

      <h2 style={{ marginTop: 24 }}>الصور والوصف</h2>
      <div className="form-grid">
        <div className="field">
          <span>الصورة الرئيسية</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {image && <img src={image} alt="" className="upload-preview" />}
          <input name="image" value={image} onChange={(e) => setImage(e.target.value)} dir="ltr" placeholder="/products/m01.webp أو https://…" />
          <ImageUpload label="⬆ رفع صورة من الهاتف أو الحاسوب" onDone={setImage} />
        </div>
        <div className="field">
          <span>صور إضافية (رابط في كل سطر) — تظهر في معرض صفحة العطر، والأولى تظهر عند المرور على البطاقة</span>
          <textarea name="gallery" value={gallery} onChange={(e) => setGallery(e.target.value)} rows={2} dir="ltr" />
          <ImageUpload label="⬆ إضافة صورة للمعرض" onDone={(url) => setGallery(gallery.trim() ? `${gallery.trim()}\n${url}` : url)} />
        </div>
        <label className="field full"><span>مقدمة الوصف بالعربية (اختياري — يُكتب الوصف الكامل تلقائياً من المكونات)</span><textarea name="description_ar" defaultValue={p.description_ar} rows={2} /></label>
        <label className="field full"><span>Introduction en français (optionnel)</span><textarea name="description_fr" defaultValue={p.description_fr} rows={2} dir="ltr" /></label>
      </div>

      <div className="toolbar" style={{ marginTop: 16 }}>
        <button className="btn btn-dark" disabled={pending}>{pending ? 'جاري الحفظ…' : 'حفظ'}</button>
        <a href="/admin/products" className="btn btn-light">إلغاء</a>
        {p.code && <a href={`/p/${p.code.toLowerCase()}`} target="_blank" className="btn btn-light">عرض في الموقع ↗</a>}
        {state?.error && <span className="error">{state.error}</span>}
      </div>
    </form>
  );
}
