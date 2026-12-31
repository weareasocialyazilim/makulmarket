import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactLink } from '@/components/makul/ContactLink';
import { Page as Frame } from '@/components/makul/Page';

export const metadata: Metadata = { title: 'Bu sayfa yok' };

export default function NotFound() {
  return (
    <Frame>
      <h1>Bu sayfa yok</h1>
      <p className="sub">Bağlantı eski olabilir. Ana sayfadan devam edebilirsin.</p>
      <div className="row acts"><Link className="b" href="/">Ana sayfaya dön</Link></div>
      <p className="sub">Bir bağlantımız bozuksa bize yaz: <ContactLink /></p>
    </Frame>
  );
}
