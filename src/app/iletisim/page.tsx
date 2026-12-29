import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactLink } from '@/components/makul/ContactLink';
import { Page as Frame } from '@/components/makul/Page';
import { OWNER } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'İletişim',
  description: 'Makul Market’e öneri, hata bildirimi ve iş birliği için nasıl ulaşırsın?',
  alternates: { canonical: '/iletisim' },
};

export default function Page() {
  return (
    <Frame>
      <div className="prose">
        <h1>İletişim</h1>
        <p>Makul Market bir {OWNER} projesidir. Bize <ContactLink /> adresinden yazabilirsin.</p>
        <h2>Bir hata mı gördün?</h2>
        <p>Hangi sayfada olduğunu ve ne yapmaya çalıştığını yaz, ekran görüntüsü de eklersen daha hızlı buluruz. Yanlış alerjen ya da besin bilgisi gördüysen mutlaka haber ver.</p>
        <h2>Siparişinle ilgili sorular</h2>
        <p>Makul Market satış ve teslimat yapmaz. Sipariş, iade ve ödeme için alışveriş yaptığın markete ulaşmalısın.</p>
        <h2>Kişisel verilerin</h2>
        <p>Verinle ilgili taleplerini de aynı adrese yazabilirsin. Ayrıntısı <Link className="t" href="/gizlilik-politikasi">gizlilik metninde</Link>.</p>
        <h2>Marketler ve iş birliği</h2>
        <p>Fiyatlarını Makul Market’te göstermek isteyen marketler de bize bu adresten ulaşabilir. Ne gerektiğini <Link className="t" href="/marketini-ekle">Marketini ekle</Link> sayfasında anlattık.</p>
      </div>
    </Frame>
  );
}
