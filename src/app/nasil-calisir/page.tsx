import type { Metadata } from 'next';
import Link from 'next/link';
import { catalog } from '@/lib/makul';
import { Page as Frame } from '@/components/makul/Page';

export const metadata: Metadata = {
  title: 'Nasıl çalışır?',
  description: 'Makul Market sepet toplamını, teslimat ücretini, minimum sepeti ve besin değerlerini nasıl hesaplar?',
  alternates: { canonical: '/nasil-calisir' },
};

export default function Page() {
  return (
    <Frame>
      <div className="prose">
        <h1>Nasıl çalışır?</h1>
        <p>Amacımız, mutfak alışverişinde makul fiyatı görmeni ve ödemeni kolaylaştırmak. Yemek söyleyerek, haftanı planlayarak ya da ürünleri tek tek ekleyerek aynı sepeti doldurursun.</p>
        <ul>
          <li>Satış yapmayız, satıştan komisyon almayız. Siparişi markette sen verirsin.</li>
          <li>Marketleri ürün, teslimat ve ek ücretlerin toplamına göre sıralarız.</li>
          <li>Bir marketin fiyatını yalnızca izniyle ya da açık lisanslı veriden gösteririz.</li>
        </ul>
        <h2>Veriler nereden geliyor?</h2>
        {catalog.isSample && (
          <>
            <p><b>Örnek:</b> Karşılaştırmadaki marketler, fiyatlar ve teslimat kuralları bizim uydurduğumuz deneme verisidir.</p>
            <p><b>Gerçek:</b> Şimdilik yalnızca İZMAR mağazalarının fiyatları gerçektir ve yalnızca İzmir’deki adreslerde görünür. Başka marketler ve şehirler için geçerli değildir. Bu liste İzmir Büyükşehir Belediyesi’nin açık verisidir; tarihi sayfanın başında, kaynağı ve lisansı sonunda yazar. Listeyi günde en çok bir kez yenileriz. Tek market olduğu için orada karşılaştırma yapmayız; stok, şube ve teslimat bilgisi listede yoktur.</p>
            <p><b>Hal fiyatı:</b> İZMAR listesinde olmayan sebzelerde İzmir halinin ortalama toptan fiyatını ayrıca gösteririz, market tutarına eklemeyiz.</p>
          </>
        )}
        <p><b>Tarif ve besin:</b> Tarif miktarlarını yayımlanmış tariflerle karşılaştırdık. Besin değerleri USDA veritabanından hesaplanan tahminlerdir.</p>
        <p><b>Ürün fotoğrafları:</b> Temsilidir, ürünün türünü gösterir. Markası, paketi ve boyu farklı olabilir. Fotoğrafı olmayan üründe reyonunun simgesi durur. <Link href="/gorseller">Fotoğrafların sahipleri ve lisansları</Link></p>
        <h2>Market toplamı</h2>
        <p>Toplama ürünler, teslimat ücreti, poşet ve hizmet bedeli girer. Minimum sepetin altında kalan marketi önermeyiz. Bir ürün markette yoksa, onu başka marketten almanın bedelini de ekleriz.</p>
        <h2>Adresin</h2>
        <p>Adresini yazarsan orada geçerli olan fiyatları gösteririz.{catalog.isSample && ' Adresin için gerçek fiyat yoksa örnek marketleri görürsün; bunlar gerçekte teslimat yapmaz.'} Adresini sayfaların başındaki konum düğmesinden değiştirebilirsin. Yalnızca bu cihazda kalır, markete de göndermeyiz. Siparişte kopyalayabilmen için listende görünür.</p>
        <h2>Marka fark etmez mi, eder mi?</h2>
        <p>Temel üründe her marketin aynı boydaki en ucuz markasını sayarız. Belirli bir marka istersen onu ayrıca arayıp ekleyebilirsin. Aynı ürünü marketler arasında barkoduyla, barkod yoksa marka, ad ve boyuyla eşleştiririz. Emin olamadığımızı ayrı ürün olarak bırakırız.</p>
        <h2>Artanı değerlendir</h2>
        <p>Paketlerden artacak miktarı hesaplar, bunu en çok kullanan yemekleri öneririz. Yeni alman gereken paketlerin yaklaşık tutarını da yazarız.</p>
        <h2>Listemizde olmayan yemek</h2>
        <p>Malzemelerini kendin belirleyip sepete ekleyebilirsin. Böyle yemeklerde alerjen bilgisi bilinmiyor sayılır, etiketleri mutlaka kontrol et.</p>
        <h2>Kişi başı maliyet</h2>
        <p>Yemekte kullanılan miktarın yaklaşık karşılığıdır. Sepette ise paketin tamamını ödersin, kalan malzeme evde durur.</p>
        <h2>Bütçene göre menü</h2>
        <p>Haftalık planda kişi sayını ve bütçeni yazınca, bütün malzemesinin fiyatını bildiğimiz ev yemeklerinden yedi akşamlık menü çıkarırız. Haftayı tek başına tamamlayan en uygun marketin tutarına, seçtiysen teslimatına bakarız ve bütçeni aşmayız. Türleri dengeleriz, ortak paketleri bir kez sayarız. Evde var dediğin malzemeler tutara girmez. Bütçe yetmezse bunu ve yaklaşık ne kadar gerektiğini söyleriz.</p>
        <p>Planını kendin yaptıysan “Bu planı bütçeme sığdır” önce pahalı malzemeyi, yetmezse yemeği daha ucuzuyla değiştirir. Her değişikliği ve kazancını gösterir, tek dokunuşla geri alabilirsin.</p>
        <h2 id="besin">Kalori ve besin değerleri</h2>
        <p>Tarifteki çiğ malzemelerin ortalama değerlerinden hesaplanan tahminlerdir. Malzeme değerleri ABD Tarım Bakanlığı’nın (USDA) açık besin veritabanından gelir, Türkiye’deki üründe farklı olabilir. Marka, pişirme ve porsiyon sonucu değiştirir.</p>
        <h2>Alerjen uyarıları</h2>
        <p><Link href="/profil#alerjen">Alerjenlerini seçersen</Link> içerdiğini bildiğimiz yemek ve ürünlerde uyarı çıkar. Uyarı çıkmaması “içermez” demek değildir, etiketi mutlaka kontrol et.</p>
      </div>
    </Frame>
  );
}
