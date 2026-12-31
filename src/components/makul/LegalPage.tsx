import type { ReactNode } from 'react';
import { OWNER } from '@/lib/contact';
import { ContactLink } from '@/components/makul/ContactLink';
import { Page as Frame } from '@/components/makul/Page';

/** Yasal metinler avukat onayına kadar taslaktır; onaylanınca `draft` kaldırılır */
export function LegalPage({ title, draft = true, children }: { title: string; draft?: boolean; children: ReactNode }) {
  return (
    <Frame>
      <div className="prose">
        <h1>{title}</h1>
        {draft && <p className="algnote">Bu metin taslaktır ve henüz bir avukat tarafından onaylanmamıştır.</p>}
        {children}
        <h2>İletişim</h2>
        <p>Makul Market bir {OWNER} projesidir. Bize <ContactLink /> adresinden yazabilirsin.</p>
      </div>
    </Frame>
  );
}
