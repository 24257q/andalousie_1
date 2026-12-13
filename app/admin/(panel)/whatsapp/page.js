import { Tester } from './Tester';
import { sendingEnabled } from '@/lib/whatsapp/api';

export default function WhatsAppBotPage() {
  return (
    <>
      <h1>الرد الآلي على واتساب</h1>
      <p className="muted">
        جرّب البوت هنا كأنك زبون. هذه التجربة لا ترسل شيئاً لواتساب. الإرسال الفعلي للزبائن:{' '}
        <strong>{sendingEnabled() ? 'مفعّل' : 'متوقف (WA_BOT_ENABLED غير معيّن)'}</strong>
      </p>
      <Tester />
    </>
  );
}
