'use server';
import { requireAdmin } from '@/lib/auth';
import { answer } from '@/lib/whatsapp/bot';

// تجربة الرد الآلي من لوحة التحكم: لا يرسل شيئاً لواتساب ولا يحفظ المحادثة
export async function tryBot(history) {
  await requireAdmin();
  if (!process.env.ANTHROPIC_API_KEY) return { error: 'ANTHROPIC_API_KEY غير معيّن في Vercel بعد' };
  const clean = (Array.isArray(history) ? history : [])
    .slice(-12)
    .map((m) => ({ role: m.role === 'bot' ? 'bot' : 'customer', body: String(m.body || '').slice(0, 1000) }));
  try {
    const out = await answer(clean);
    return out ? { reply: out.reply, handoff: out.handoff, reason: out.reason } : { error: 'لا توجد رسالة' };
  } catch (e) {
    return { error: e.message };
  }
}
