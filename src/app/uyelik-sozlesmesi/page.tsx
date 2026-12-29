import type { Metadata } from 'next';
import { OWNER } from '@/lib/contact';
import { LegalPage } from '@/components/makul/LegalPage';

export const metadata: Metadata = { title: 'Kullanım koşulları', alternates: { canonical: '/uyelik-sozlesmesi' } };

export default function Page() {
  return (
    <LegalPage title="Kullanım koşulları ve üyelik">
      <h2>Ne yapıyoruz?</h2>
      <p>Makul Market bir alışveriş asistanıdır. Yemeklerden alışveriş listesi çıkarır ve marketlerin toplamını karşılaştırır. Satış yapmaz, ödeme almaz, teslimat yapmaz ve hiçbir marketin temsilcisi değildir.</p>
      <h2>Hizmeti kim sunuyor?</h2>
      <p>Makul Market, {OWNER} çatısı altında yürütülür.</p>
      <p className="algnote"><b>Yayından önce doldurulacak:</b> hizmeti sunanın resmî unvanı, açık adresi, vergi ve sicil bilgileri.</p>
      <h2>Fiyatlar ve teslimat</h2>
      <p>Gösterilen tutarlar bilgi amaçlıdır. Son fiyatı, stoğu, minimum sepeti ve teslimat ücretini siparişi verdiğin market belirler. Sipariş, iade ve cayma işlemleri o marketle senin arandadır.</p>
      <h2 id="alerjen">Alerjen bilgisi</h2>
      <p>Alerjen uyarıları yalnızca yardımcı bilgidir ve eksik olabilir. Uyarı görünmemesi, o alerjenin üründe ya da yemekte bulunmadığı anlamına gelmez. Üretici içeriği değiştirebilir, üretimde bulaşma olabilir. Satın almadan ve tüketmeden önce ürünün etiketini kontrol etmek senin sorumluluğundadır.</p>
      <h2 id="besin">Besin değerleri</h2>
      <p>Kalori ve besin değerleri çiğ malzeme miktarlarından hesaplanan yaklaşık değerlerdir. Tıbbi ya da diyet tavsiyesi değildir. Sağlık durumun için doktoruna veya diyetisyenine danış.</p>
      <h2>Tarifler</h2>
      <p>Tariflerdeki süreler ve miktarlar yaklaşıktır. Et ve yumurtanın tamamen piştiğinden emin ol.</p>
      <h2>Hesabın</h2>
      <p>Hesap açmak zorunlu değildir. Hesabına e-postana gelen kodla ya da Google ile girersin. Bu kodu kimseyle paylaşma. Hesabını istediğin zaman Hesabım sayfasından silebilirsin.</p>
    </LegalPage>
  );
}
