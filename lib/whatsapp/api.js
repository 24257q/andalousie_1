// إرسال رسائل واتساب عبر Cloud API (ميتا مباشرة) أو عبر مزوّد 360dialog (نفس صيغة ميتا).
// كل المفاتيح في متغيرات البيئة على Vercel، ولا شيء منها في الكود.
import crypto from 'crypto';

const env = (k) => process.env[k] || '';
const provider = () => (env('WA_PROVIDER') || 'meta').toLowerCase();

function endpoint() {
  if (provider() === '360dialog') {
    return { url: 'https://waba-v2.360dialog.io/messages', headers: { 'D360-API-KEY': env('WA_API_KEY') } };
  }
  const version = env('WA_GRAPH_VERSION') || 'v23.0';
  return {
    url: `https://graph.facebook.com/${version}/${env('WA_PHONE_NUMBER_ID')}/messages`,
    headers: { Authorization: `Bearer ${env('WA_ACCESS_TOKEN')}` },
  };
}

// الإرسال الفعلي لا يحدث إلا إذا كان WA_BOT_ENABLED=1 (وإلا يُكتب الرد في السجل فقط)
export const sendingEnabled = () => env('WA_BOT_ENABLED') === '1';

export async function sendText(to, text, replyTo) {
  if (!sendingEnabled()) {
    console.log('[wa-bot] dry run, not sent:', to, text);
    return { dryRun: true };
  }
  const { url, headers } = endpoint();
  const body = {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'text',
    text: { body: text, preview_url: false },
    ...(replyTo ? { context: { message_id: replyTo } } : {}),
  };
  const r = await fetch(url, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`whatsapp send ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r.json();
}

const same = (x, y) => {
  const a = Buffer.from(String(x || ''));
  const b = Buffer.from(String(y || ''));
  return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
};

// يتأكد أن الطلب جاء فعلاً من واتساب، وإلا يُرفض:
// - ميتا مباشرة: توقيع X-Hub-Signature-256 بسر التطبيق WA_APP_SECRET
// - 360dialog: مفتاح سري في رابط الـ webhook (?key=WA_WEBHOOK_SECRET)
export function authentic(url, raw, signature) {
  if (provider() === '360dialog') return same(new URL(url).searchParams.get('key'), env('WA_WEBHOOK_SECRET'));
  const secret = env('WA_APP_SECRET');
  if (!secret) return false;
  return same(signature, `sha256=${crypto.createHmac('sha256', secret).update(raw).digest('hex')}`);
}
