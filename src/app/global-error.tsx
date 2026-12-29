'use client';

import { CONTACT_EMAIL } from '@/lib/contact';

/** Çatı da çökerse görünen son sayfa; stil dosyasına güvenmez */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="tr">
      <body style={{ margin: 0, padding: '3rem 1.25rem', fontFamily: 'system-ui, sans-serif', color: '#0e2b3f', background: '#fff' }}>
        <h1>Bir şeyler ters gitti</h1>
        <p>Sayfayı yeniden deneyebilirsin.</p>
        <button type="button" onClick={reset} style={{ minHeight: 44, padding: '0 1.25rem', border: 0, borderRadius: 22, background: '#0e2b3f', color: '#fff', font: 'inherit', fontWeight: 600 }}>Yeniden dene</button>
        <p>Düzelmezse bize yaz: <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: 'inherit' }}>{CONTACT_EMAIL}</a></p>
      </body>
    </html>
  );
}
