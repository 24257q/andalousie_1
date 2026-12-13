// Webhook واتساب: يستقبل رسائل الزبائن ويرد عليها آلياً.
// GET: تحقق ميتا عند ربط الـ webhook. POST: رسائل جديدة.
import { after } from 'next/server';
import { authentic, sendText } from '@/lib/whatsapp/api';
import { answer, OWNER_CONTACT } from '@/lib/whatsapp/bot';
import { save, history, pause, isPaused, botRepliesToday } from '@/lib/whatsapp/store';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const PAUSE_HOURS = 12; // إذا رد بابو بنفسه من نفس الرقم، يسكت البوت مع هذا الزبون
const MAX_REPLIES_PER_DAY = 20; // حد أقصى لردود البوت لكل زبون في اليوم

const HANDOFF_AR = `شكراً لتواصلك مع دار العطور أندلسي. لهذا الطلب راسل بابو مباشرة على واتساب ${OWNER_CONTACT} وسيرد عليك شخصياً.`;
const IMAGE_AR = `شكراً. لا أستطيع قراءة الصور هنا، فأرسلها إلى بابو مباشرة على واتساب ${OWNER_CONTACT} مع اسمك وكود العطر، وسيتحقق ويرد عليك.`;
const VOICE_AR = 'عذراً، لا أستطيع سماع الرسائل الصوتية. اكتب لنا اسم العطر أو كوده (مثل M07) وسنرد عليك فوراً.';

export async function GET(req) {
  const p = new URL(req.url).searchParams;
  const token = process.env.WA_VERIFY_TOKEN;
  if (token && p.get('hub.mode') === 'subscribe' && p.get('hub.verify_token') === token) {
    return new Response(p.get('hub.challenge') || '', { status: 200 });
  }
  return new Response('forbidden', { status: 403 });
}

export async function POST(req) {
  const raw = await req.text();
  if (!authentic(req.url, raw, req.headers.get('x-hub-signature-256'))) {
    return new Response('forbidden', { status: 403 });
  }
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return new Response('bad request', { status: 400 });
  }
  // نرد على واتساب فوراً (وإلا يعيد الإرسال)، ونعالج الرسائل بعد ذلك
  after(() => handle(payload).catch((e) => console.error('[wa-bot]', e)));
  return new Response('ok', { status: 200 });
}

const textOf = (m) =>
  m.text?.body ?? m.button?.text ?? m.interactive?.button_reply?.title ?? m.interactive?.list_reply?.title ?? null;

async function handle(payload) {
  for (const entry of payload.entry || []) {
    for (const change of entry.changes || []) {
      const v = change.value || {};
      // رسائل أرسلها بابو بنفسه من تطبيق واتساب الأعمال: البوت يسكت مع هذا الزبون
      for (const e of v.message_echoes || []) {
        if (!e.to) continue;
        await save(e.to, 'owner', textOf(e) ?? `[${e.type}]`, e.id);
        await pause(e.to, PAUSE_HOURS, 'owner replied');
      }
      for (const m of v.messages || []) await onMessage(m);
    }
  }
}

async function onMessage(m) {
  const waId = m.from;
  if (!waId || ['reaction', 'system', 'unsupported', 'ephemeral'].includes(m.type)) return;
  const text = textOf(m);
  const fresh = await save(waId, 'customer', text ?? `[${m.type}]`, m.id);
  if (!fresh || (await isPaused(waId))) return;

  // handoffReason: يُسجَّل في سجل Vercel فقط، والبوت يبقى يجيب عن أسئلة العطور الأخرى
  const reply = async (body, handoffReason) => {
    await sendText(waId, body, m.id);
    await save(waId, 'bot', body);
    if (handoffReason) console.log('[wa-bot] handoff', waId, handoffReason);
  };

  if (text === null) {
    if (m.type === 'sticker') return;
    if (m.type === 'audio' || m.type === 'video') return reply(VOICE_AR);
    if (m.type === 'image' || m.type === 'document') return reply(IMAGE_AR, `customer sent ${m.type}`);
    return reply(HANDOFF_AR, `customer sent ${m.type}`);
  }

  if ((await botRepliesToday(waId)) >= MAX_REPLIES_PER_DAY) {
    await pause(waId, PAUSE_HOURS, 'daily bot limit');
    return;
  }

  const out = await answer(await history(waId)).catch((e) => {
    console.error('[wa-bot] model error', e);
    return { reply: '', handoff: true, reason: 'model error' };
  });
  if (!out) return;
  if (out.handoff) return reply(out.reply || HANDOFF_AR, out.reason || 'handoff');
  if (out.reply) return reply(out.reply);
}
