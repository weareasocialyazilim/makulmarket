import type { Metadata } from 'next';
import { ContactLink } from '@/components/makul/ContactLink';
import { Page as Frame } from '@/components/makul/Page';
import { CONTACT_EMAIL } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'Marketini ekle',
  description: 'Marketinin fiyatlarını Makul Market’te göstermek için nasıl başvurursun?',
  alternates: { canonical: '/marketini-ekle' },
};

export default function Page() {
  return (
    <Frame>
      <div className="prose">
        <h1>Marketini ekle</h1>
        <p>Müşterilerin, sepetinin teslimat dahil sende kaça geldiğini görsün. Sipariş ve ödeme senin sitende kalır.</p>
        <h2>Bilmen gerekenler</h2>
        <ul>
          <li>Satış yapmıyoruz, satıştan komisyon almıyoruz.</li>
          <li>Fiyatlarını yalnızca senin izninle ya da açık lisanslı veriden gösteririz.</li>
          <li>Sıralamayı sepetin toplamı belirler. Sepeti eksiksiz teslim edemeyen, minimum sepetin altında kalan ya da teslimat kuralı bilinmeyen market geride yer alır.</li>
        </ul>
        <h2>Nasıl eklenir?</h2>
        <ol className="how col">
          <li><b>Bize yaz</b>Marketinin adını, sitesini ve teslimat yaptığın bölgeleri gönder.</li>
          <li><b>Ürün dosyanı paylaş</b>Fiyat karşılaştırma siteleri için hazırladığın bir ürün dosyası varsa onu gönderebilirsin. Uygun olup olmadığına birlikte bakarız.</li>
          <li><b>Birlikte kontrol edelim</b>Ürünler, fiyatlar ve teslimat kuralları doğruysa marketini açarız.</li>
        </ol>
        <h2>Dosyada neler olmalı?</h2>
        <ul>
          <li>Ürün adı, markası, boyu ve fiyatı</li>
          <li>Varsa barkod ve ürün sayfasının bağlantısı</li>
          <li>Fiyatın tarihi</li>
          <li>Teslimat bölgesi, ücreti, minimum sepet ve ek ücretler</li>
        </ul>
        <div className="row acts">
          <a className="b" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Marketimi eklemek istiyorum')}`}>Bize yaz</a>
        </div>
        <p className="sub">Adresimiz: <ContactLink /></p>
      </div>
    </Frame>
  );
}
