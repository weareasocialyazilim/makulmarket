import { fullCatalog } from '@/lib/makul';
import type { Metadata } from 'next';
import { accountsEnabled } from '@/lib/account/client';
import { dishProvider } from '@/lib/dish-ai';
import { OWNER } from '@/lib/contact';
import { ContactLink } from '@/components/makul/ContactLink';
import { LegalPage } from '@/components/makul/LegalPage';

export const metadata: Metadata = { title: 'Gizlilik ve KVKK', alternates: { canonical: '/gizlilik-politikasi' } };

export default function Page() {
  return (
    <LegalPage title="Gizlilik ve KVKK aydınlatma metni">
      <h2>Veri sorumlusu</h2>
      <p>Makul Market, {OWNER} çatısı altında yürütülür.</p>
      <p className="algnote"><b>Yayından önce doldurulacak:</b> veri sorumlusunun resmî unvanı, açık adresi, vergi ve sicil bilgileri.</p>
      <h2>Yalnızca senin cihazında kalanlar</h2>
      <p>Sepetin, seçtiğin market, siparişi verdiğini işaretlediğin an, market seçtiğin son dört sepet, haftalık planın, bütçen, evde var dediğin ürünler, adresin ve alerjen seçimin tarayıcında saklanır. {accountsEnabled ? 'Hesap açmazsan bunları sunucumuzda saklamayız.' : 'Bunları sunucumuzda saklamayız.'} Hesabım sayfasından hepsini silebilirsin.</p>
      <h2>Adresin</h2>
      <p>İl, ilçe, mahalle, sokak ve kapı numaranı yazarsın; bina, kat, daire ve tarif isteğe bağlıdır. Yazmadan da siteyi kullanabilirsin. Cihazının konumunu istemeyiz. Adresin{accountsEnabled ? ' hesabına kaydedilmez,' : ''} markete iletilmez ve paylaştığın listeye eklenmez. Yalnızca tarayıcında durur; hangi fiyatların geçerli olduğunu bulmak ve siparişte kopyalayabilmen için kullanılır. Hesabım sayfasından ya da adres penceresinden silebilirsin. Mahalle listesini getirmek için seçtiğin ilin plaka kodu sunucumuza gider{fullCatalog.isSample ? '; adresinin geri kalanı gitmez.' : '. Ürün ararken il ve ilçen de gider, adresinin geri kalanı gitmez.'}</p>
      <h2>Ürün ararken</h2>
      <p>Aradığın söz ve reyon ile sepetindeki markalı ürünlerin kodları, fiyatlarını getirebilmek için sunucumuza gider. Bunları sana ait bir kayda bağlamayız. Aşağıdaki teknik kayıtlarda isteğin adresi içinde kalabilir. Alerjen seçimin bu isteklere eklenmez.</p>
      <h2>Alerjen seçimi</h2>
      <p>Alerji bilgisi sağlık verisi sayılır. Bu yüzden seçimin hesabına kaydedilmez, yalnızca uyarı göstermek için kendi cihazında kullanılır.</p>
      <h2>Sesle yazma</h2>
      <p>Mikrofonu yalnızca sen düğmeye basınca kullanırız. Sesi yazıya tarayıcın çevirir; bazı tarayıcılar bunun için sesi kendi sunucularına gönderir. Ses bize gelmez, kaydını tutmayız.</p>
      <h2>Fotoğraftan liste okuma</h2>
      <p>Seçtiğin fotoğraftaki yazı kendi cihazında okunur. Fotoğraf sunucumuza ya da başka bir hizmete gönderilmez, okunduktan sonra saklanmaz.</p>
      <h2>Listen</h2>
      <p>Yazdığın, söylediğin ya da fotoğraftan okunan liste cihazında ürünlere çevrilir. Tam tanıyamadığımız satırlardaki sözcükler, rafta aranmak için ürün araması gibi sunucumuza gider.</p>
      {dishProvider() && (
        <>
          <h2>Yapay zekâ ile malzeme taslağı</h2>
          <p>Listemizde olmayan bir yemek için taslak istersen, yazdığın yemek adı taslağı hazırlayan yapay zekâ hizmetine gönderilir. Hizmet yurt dışında olabilir. Alerjenlerin, sepetin ve hesap bilgilerin gönderilmez.</p>
        </>
      )}
      {accountsEnabled && (
        <>
          <h2>Hesap açarsan</h2>
          <p>E-posta adresin ile sepetin, seçtiğin market, siparişi verdiğini işaretlediğin an, son dört sepetin, haftalık planın, bütçen, evde var dediğin ürünler ve teslimat tercihlerin hesabında saklanır. Amacımız bunları bütün cihazlarında aynı göstermektir. Google ile girersen Google bize adını, e-posta adresini ve profil fotoğrafının bağlantısını iletir. Telefon numarası ya da şifre istemeyiz, adresini hesabına kaydetmeyiz.</p>
          <p>Bu bilgiler Supabase altyapısında tutulur; sunucular ve hizmet sağlayıcı yurt dışında olabilir. Alerjen seçimin hesabına hiçbir zaman gönderilmez.</p>
          <p>Hesabım sayfasındaki “Hesabımı sil” düğmesi hesabını ve ona bağlı bütün kayıtları siler. Yedeklerdeki kopyalar, yedek süresi dolunca silinir.</p>
        </>
      )}
      <h2>Teknik kayıtlar</h2>
      <p>Barındırma hizmeti, siteyi sunmak ve kötüye kullanımı önlemek için IP adresi ve tarayıcı bilgisi içeren kayıtlar tutabilir. Reklam ya da izleme aracı kullanmıyoruz.</p>
      <h2>Haklarınız</h2>
      <p>6698 sayılı Kanun’un 11. maddesine göre verinizin işlenip işlenmediğini öğrenebilir, düzeltilmesini veya silinmesini isteyebilir ve işlemeye itiraz edebilirsiniz. Talebinizi <ContactLink /> adresine yazabilirsiniz.</p>
    </LegalPage>
  );
}
