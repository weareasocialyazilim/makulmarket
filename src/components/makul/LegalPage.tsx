import type { ReactNode } from 'react';
import { Page as Frame } from '@/components/makul/Page';

/** Yasal metinler avukat onayına kadar taslaktır; onaylanınca `draft` kaldırılır */
export function LegalPage({ title, draft = true, children }: { title: string; draft?: boolean; children: ReactNode }) {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <Frame>
      <div className="prose">
        <h1>{title}</h1>
        {draft && <p className="algnote">Bu metin taslaktır ve henüz bir avukat tarafından onaylanmamıştır.</p>}
        {children}
        <h2>İletişim</h2>
        <p>{contact ? <a href={`mailto:${contact}`}>{contact}</a> : 'İletişim adresi site yayına alınmadan önce buraya eklenecek.'}</p>
      </div>
    </Frame>
  );
}
