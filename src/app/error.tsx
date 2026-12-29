'use client';

import { ContactLink } from '@/components/makul/ContactLink';
import { Page as Frame } from '@/components/makul/Page';
export default function Error({ reset }: { reset: () => void }) {
  return (
    <Frame>
      <h1>Bir şeyler ters gitti</h1>
      <p className="sub">Sepetin bu cihazda duruyor. Sayfayı yeniden deneyebilirsin.</p>
      <div className="row acts"><button type="button" className="b" onClick={reset}>Yeniden dene</button></div>
      <p className="sub">Düzelmezse bize yaz: <ContactLink /></p>
    </Frame>
  );
}
