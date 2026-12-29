import type { Metadata } from 'next';
import { dishProvider } from '@/lib/dish-ai';
import { LegalPage } from '@/components/makul/LegalPage';

export const metadata: Metadata = { title: 'Gizlilik ve KVKK', alternates: { canonical: '/gizlilik-politikasi' } };

export default function Page() {
  return (
    <LegalPage title="Gizlilik ve KVKK aydınlatma metni">
      <h2>Veri sorumlusu</h2>
      <p>Kemal Tekşal (bireysel girişimci).</p>
      <h2>Yalnızca senin cihazında kalanlar</h2>
      <p>Sepetin, market seçtiğin son dört sepet, haftalık planın, bütçen, evde var dediğin ürünler ve alerjen seçimin tarayıcında saklanır. Bunları sunucumuza göndermeyiz ve göremeyiz. Hesabım sayfasından hepsini silebilirsin.</p>
      <h2>Alerjen seçimi</h2>
      <p>Alerji bilgisi sağlık verisi sayılır. Bu yüzden seçimin hesabına kaydedilmez, yalnızca uyarı göstermek için kendi cihazında kullanılır.</p>
      <h2>Sesle arama</h2>
      <p>Mikrofonu yalnızca sen düğmeye basınca kullanırız. Sesi yazıya tarayıcın çevirir; bazı tarayıcılar bunun için sesi kendi sunucularına gönderir. Biz ses kaydı almayız.</p>
      {dishProvider() && (
        <>
          <h2>Yapay zekâ ile malzeme taslağı</h2>
          <p>Listemizde olmayan bir yemek için taslak istersen, yazdığın yemek adı taslağı hazırlayan yapay zekâ hizmetine gönderilir. Hizmet yurt dışında olabilir. Alerjenlerin, sepetin ve hesap bilgilerin gönderilmez.</p>
        </>
      )}
      <h2>Hesap açarsan</h2>
      <p>Adın, soyadın, e-posta adresin, telefon numaran ve eklediğin adresler hesabını sunabilmek için Supabase altyapısında saklanır. Google ile girersen Google bize adını ve e-posta adresini iletir.</p>
      <h2>Teknik kayıtlar</h2>
      <p>Barındırma hizmeti, siteyi sunmak ve kötüye kullanımı önlemek için IP adresi ve tarayıcı bilgisi içeren kayıtlar tutabilir. Reklam ya da izleme aracı kullanmıyoruz.</p>
      <h2>Haklarınız</h2>
      <p>6698 sayılı Kanun’un 11. maddesine göre verinizin işlenip işlenmediğini öğrenebilir, düzeltilmesini veya silinmesini isteyebilir ve işlemeye itiraz edebilirsiniz.</p>
    </LegalPage>
  );
}
