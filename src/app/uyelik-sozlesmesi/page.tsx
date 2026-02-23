import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Üyelik Sözleşmesi',
};

export default function UyelikSozlesmesiPage() {
  return (
    <div className="p-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <Link href="/profile" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground mb-6">
        <ChevronLeft className="w-4 h-4" />
        Profile Dön
      </Link>
      <h1 className="text-3xl font-black text-foreground mb-4">Üyelik Sözleşmesi</h1>
      <div className="prose prose-lg prose-p:text-muted-foreground prose-h2:text-foreground prose-h3:text-foreground prose-strong:text-foreground prose-ul:text-muted-foreground max-w-none bg-card border rounded-2xl p-8">

        <p><strong>Yürürlülük Tarihi:</strong> [GG.AA.YYYY]</p>

        <p>
          Lütfen platformumuzu kullanmadan önce bu üyelik sözleşmesini dikkatlice okuyunuz. Platforma üye olarak ve hizmetleri kullanarak, aşağıda belirtilen şartları kabul etmiş sayılırsınız.
        </p>
        <section className="mb-8">
          <h2 className="text-xl font-black text-foreground mb-4">3. Hizmet Kapsamı ve "MAKUL" Felsefemiz</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Makul Market, bir satış platformu değil, akıllı bir <strong>alışveriş asistanıdır</strong>. Temel amacımız, kullanıcının (yani senin) market alışverişlerinde en avantajlı, en kârlı ve en <strong>MAKUL</strong> seçeneğe ulaşmanı sağlamaktır.
          </p>
          <div className="bg-primary/5 border border-primary/10 rounded-2xl p-6 mb-4">
            <h3 className="font-black text-primary mb-2 italic">Önemli Şeffaflık Notu:</h3>
            <ul className="list-disc list-inside space-y-2 text-sm text-secondary-foreground font-medium">
              <li>Platformda gösterilen fiyatlar marketlerin web sitelerinden anlık veya periyodik olarak çekilmektedir.</li>
              <li>Marketlerdeki anlık fiyat değişimleri, kampanya bitişleri veya stok durumları nedeniyle Makul Market üzerindeki veriler ile market kasasındaki veriler arasında farklar oluşabilir.</li>
              <li>Sitemiz üzerinden yapılan market yönlendirmelerinde, sepet transferi sonrası fiyat kontrolü yapma sorumluluğu kullanıcıya aittir.</li>
              <li>Makul Market, hiçbir marketin resmi temsilcisi olmayıp, tamamen bağımsız bir karşılaştırma servisidir.</li>
            </ul>
          </div>
        </section>

        <h2 className="text-xl font-bold border-b pb-2 mb-4 mt-8">LÜTFEN DİKKAT: Bu Bir Şablondur</h2>
        <p className="font-bold text-destructive">
          Bu metin, yasal geçerliliği olan bir üyelik sözleşmesi DEĞİLDİR. Yalnızca bir avukatın veya yasal danışmanın doldurması için hazırlanmış profesyonel bir şablondur. Platformunuzu canlıya almadan önce bu metni mutlaka bir hukuk uzmanıyla birlikte kendi iş modelinize göre düzenlemelisiniz.
        </p>

        <h3 className="font-bold mt-6">1. Taraflar</h3>
        <p>
          İşbu sözleşme, bir tarafta [Şirket Tam Adı], [Şirket Adresi] adresinde mukim ("Şirket" veya "Makul Market") ile diğer tarafta Makul Market platformuna ("Platform") üye olan kullanıcı ("Üye") arasında akdedilmiştir.
        </p>

        <h3 className="font-bold mt-6">2. Sözleşmenin Konusu</h3>
        <p>
          Bu sözleşmenin konusu, Üye'nin Platform tarafından sunulan market fiyat karşılaştırma, sepet optimizasyonu, yapay zeka destekli tarif oluşturma ve ilgili diğer hizmetlerden ("Hizmetler") yararlanma şartlarının ve tarafların karşılıklı hak ve yükümlülüklerinin belirlenmesidir.
        </p>

        <h3 className="font-bold mt-6">3. Üyelik Şartları</h3>
        <ul>
          <li>Üye, platforma kayıt olurken verdiği bilgilerin (isim, e-posta, telefon vb.) doğru, güncel ve eksiksiz olduğunu beyan ve taahhüt eder.</li>
          <li>Üyelik kişiseldir ve başkasına devredilemez. Şifre güvenliğinden Üye sorumludur.</li>
          <li>Üye, 18 yaşından büyük olduğunu ve bu sözleşmeyi akdetmek için yasal ehliyete sahip olduğunu kabul eder.</li>
        </ul>

        <h3 className="font-bold mt-6">4. Tarafların Hak ve Yükümlülükleri</h3>
        <p><strong>4.1. Üye'nin Yükümlülükleri:</strong></p>
        <ul>
          <li>Platformu yasa dışı amaçlarla veya sözleşmeye aykırı bir şekilde kullanmamayı.</li>
          <li>Platformun işleyişini engelleyecek veya aksatacak herhangi bir eylemde bulunmamayı.</li>
          <li>Diğer kullanıcıların bilgilerine izinsiz erişmemeyi.</li>
        </ul>
        <p><strong>4.2. Şirket'in Yükümlülükleri:</strong></p>
        <ul>
          <li>Hizmetleri kesintisiz bir şekilde sunmak için makul çabayı göstermeyi.</li>
          <li>Üye'nin kişisel verilerini Gizlilik Politikası'na uygun olarak korumayı.</li>
          <li>Hizmetlerde yapılacak önemli değişiklikleri Üye'ye bildirmeyi.</li>
        </ul>

        <h3 className="font-bold mt-6">5. Hizmetler ve Sorumluluğun Sınırlandırılması</h3>
        <ul>
          <li><strong>Asistan Rolü:</strong> Makul Market bir satıcı veya pazar yeri değil, bir alışveriş asistanıdır. Platformun ana amacı, kullanıcının en avantajlı, kârlı ve <strong>MAKUL</strong> alışverişi yapabilmesi için veri analizi sağlamaktır.</li>
          <li><strong>Fiyat Dalgalanmaları:</strong> Marketlerden toplanan fiyat verileri anlık olarak değişebilir; marketlerin kendi içindeki kampanyaları, stok durumları veya teknik güncellemeleri nedeniyle platformdaki fiyatlar ile marketin kendi sitesindeki fiyatlar arasında farklılıklar oluşabilir. Bu tür anlık değişikliklerden Makul Market sorumlu tutulamaz.</li>
          <li><strong>Nihai Onay:</strong> Tüm fiyatlar ve kampanyalar bilgilendirme amaçlıdır. Nihai satın alma kararı ve ödeme işlemi marketin kendi platformunda gerçekleştiği için, ödeme öncesi son fiyat kontrolü Üye'nin sorumluluğundadır.</li>
          <li>Yapay zeka tarafından üretilen tarifler yalnızca birer öneridir. Alerjiler, diyet kısıtlamaları veya sağlık durumları gibi özel koşullardan Üye kendisi sorumludur.</li>
        </ul>

        <h3 className="font-bold mt-6">6. Fikri Mülkiyet Hakları</h3>
        <p>
          Platformun tasarımı, yazılımı, metinleri, görselleri ve diğer tüm içeriği ("İçerik") Şirket'e aittir veya lisanslıdır ve fikri mülkiyet yasalarıyla korunmaktadır. Üye, İçeriği Şirket'in yazılı izni olmaksızın kopyalayamaz, çoğaltamaz, dağıtamaz veya türev çalışmalarını oluşturamaz.
        </p>

        <h3 className="font-bold mt-6">7. Sözleşmenin Feshi</h3>
        <p>
          Üye, dilediği zaman hesabını silerek üyeliğini sonlandırabilir. Şirket, Üye'nin bu sözleşme şartlarından herhangi birini ihlal etmesi durumunda, önceden bildirimde bulunmaksızın üyeliği askıya alma veya feshetme hakkını saklı tutar.
        </p>

        <h3 className="font-bold mt-6">8. Uygulanacak Hukuk ve Yetki</h3>
        <p>
          İşbu sözleşmeden doğacak her türlü uyuşmazlığın çözümünde Türk Hukuku uygulanacak olup, [Şehir Adı] Mahkemeleri ve İcra Daireleri yetkilidir.
        </p>

        <h3 className="font-bold mt-6">9. İletişim</h3>
        <p>
          Bu sözleşmeyle ilgili her türlü soru ve bildirim için aşağıdaki adresten bizimle iletişime geçebilirsiniz: [E-posta Adresiniz]
        </p>
      </div>
    </div>
  );
}
