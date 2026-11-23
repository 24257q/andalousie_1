import { query } from '@/lib/db';
import { INGREDIENTS } from '@/lib/ingredients';
import { FAMILIES } from '@/lib/config';
import { ingredientPrompt, familyPrompt, familyIngredients, productPrompt } from '@/lib/prompts';
import { PromptRow } from './PromptRow';

export default async function Images() {
  const products = await query('SELECT code, name, brand, notes_top, notes_heart, notes_base FROM products ORDER BY code');
  // المكونات المستعملة فعلاً في المنتجات أولاً
  const used = new Set(products.flatMap((p) => `${p.notes_top},${p.notes_heart},${p.notes_base}`.split(',').map((s) => s.trim()).filter(Boolean)));
  const ids = Object.keys(INGREDIENTS).sort((a, b) => Number(used.has(b)) - Number(used.has(a)));

  return (
    <>
      <div className="page-head"><h1>صور حقيقية بالذكاء الاصطناعي</h1></div>

      <div className="panel guide">
        <h2>كيف تعمل؟</h2>
        <ol>
          <li>اضغط «نسخ» بجانب أي صورة، ثم الصق النص في ChatGPT (أو Gemini) واطلب منه توليد الصورة.</li>
          <li>احفظ الصورة باسم المعرّف المكتوب (مثال: <code>bergamot.png</code> أو <code>m37.png</code>).</li>
          <li>ضع الصور في مجلد المشروع:
            <ul>
              <li>المكونات → <code>images-raw/notes/</code></li>
              <li>العائلات → <code>images-raw/families/</code></li>
              <li>العطور → <code>images-raw/products/</code></li>
            </ul>
          </li>
          <li>شغّل الأمر <code dir="ltr">npm run images</code> — يحوّل الصور ويضعها في الموقع تلقائياً (أو أرسلها لي وأنا أضعها).</li>
        </ol>
        <p className="muted small">✓ = الصورة موجودة في الموقع. ✗ = يظهر الرمز البديل حتى تضيف الصورة.</p>
      </div>

      <div className="panel">
        <h2>1) صور المكونات ({ids.length})</h2>
        <div className="prompt-list">
          {ids.map((id) => (
            <PromptRow key={id} src={`/notes/${id}.webp`} file={id} title={`${INGREDIENTS[id].e} ${INGREDIENTS[id].ar}`} sub={used.has(id) ? 'مستعمل في منتجاتك' : ''} prompt={ingredientPrompt(id)} round />
          ))}
        </div>
      </div>

      <div className="panel">
        <h2>2) صور العائلات العطرية ({FAMILIES.length})</h2>
        <div className="prompt-list">
          {FAMILIES.map((f) => (
            <PromptRow key={f.id} src={`/families/${f.id}.webp`} file={f.id} title={`${f.e} ${f.ar}`} prompt={familyPrompt(f, familyIngredients(f.id))} round />
          ))}
        </div>
      </div>

      <div className="panel">
        <h2>3) صور العطور ({products.length})</h2>
        <p className="muted small">ارفع صورة قنينتك (الحالية) إلى ChatGPT مع النص، ليحافظ على شكل القنينة والكود.</p>
        <div className="prompt-list">
          {products.map((p) => (
            <PromptRow key={p.code} src={`/products/${p.code.toLowerCase()}.webp`} file={p.code.toLowerCase()} title={`${p.code} · ${p.name}`} sub={p.brand} prompt={productPrompt(p)} />
          ))}
        </div>
      </div>
    </>
  );
}
