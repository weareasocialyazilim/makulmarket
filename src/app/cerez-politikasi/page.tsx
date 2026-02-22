import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Çerez Politikası',
};

export default function CerezPolitikasiPage() {
  return (
    <div className="p-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <Link href="/profile" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground mb-6">
        <ChevronLeft className="w-4 h-4" />
        Profile Dön
      </Link>
      <h1 className="text-3xl font-black text-foreground mb-4">Çerez Politikası</h1>
      <div className="prose prose-lg prose-p:text-muted-foreground prose-h2:text-foreground prose-h3:text-foreground prose-strong:text-foreground prose-ul:text-muted-foreground max-w-none bg-card border rounded-2xl p-8">
        
        <p><strong>Son Güncelleme Tarihi:</strong> [GG.AA.YYYY]</p>

        <p>
            Biz, [Şirket Adınız] ("Şirket", "biz", "bize" veya "bizim") olarak, web sitemiz www.makulmarket.com ("Site") ve mobil uygulamamız ("Uygulama") aracılığıyla sunduğumuz hizmetlerin ("Hizmetler") bir parçası olarak çerezler ve benzeri teknolojiler kullanmaktayız. Bu Çerez Politikası, bu teknolojilerin ne olduğunu ve bunları neden kullandığımızı açıklamaktadır.
        </p>

        <h2 className="text-xl font-bold border-b pb-2 mb-4 mt-8">LÜTFEN DİKKAT: Bu Bir Şablondur</h2>
        <p className="font-bold text-destructive">
            Bu metin, yasal geçerliliği olan bir çerez politikası DEĞİLDİR. Yalnızca bir avukatın veya yasal danışmanın doldurması için hazırlanmış profesyonel bir şablondur. Platformunuzu canlıya almadan önce bu metni mutlaka bir hukuk uzmanıyla birlikte kendi iş modelinize ve yürürlükteki yasalara (KVKK, GDPR vb.) göre düzenlemelisiniz.
        </p>

        <h3 className="font-bold mt-6">1. Çerez Nedir?</h3>
        <p>
            Çerezler, bir web sitesini ziyaret ettiğinizde bilgisayarınıza veya mobil cihazınıza yerleştirilen küçük metin dosyalarıdır. Çerezler, web sitelerinin daha verimli çalışmasını sağlamak, kullanıcı deneyimini kişiselleştirmek ve site sahiplerine analitik bilgiler sunmak için yaygın olarak kullanılır.
        </p>

        <h3 className="font-bold mt-6">2. Çerezleri Neden Kullanıyoruz?</h3>
        <p>
            Çerezleri birkaç farklı nedenle kullanıyoruz:
        </p>
        <ul>
            <li>Hizmetlerimizin teknik olarak çalışması için gerekli olan bazı çerezler vardır; bunlara "zorunlu" veya "kesinlikle gerekli" çerezler diyoruz.</li>
            <li>Diğer çerezler, kullanıcılarımızın ilgi alanlarını izlememize ve hedeflememize olanak tanıyarak Hizmetlerimizdeki deneyimi geliştirmemizi sağlar ("performans" ve "işlevsellik" çerezleri).</li>
            <li>Üçüncü taraflar, Hizmetlerimiz aracılığıyla reklam, analiz ve diğer amaçlar için çerezler sunabilir.</li>
        </ul>

        <h3 className="font-bold mt-6">3. Kullandığımız Çerez Türleri</h3>
        <ul>
            <li>
                <strong>Zorunlu Çerezler:</strong> Bu çerezler, size Hizmetlerimiz aracılığıyla sunulan özellikleri sağlamak ve güvenli alanlara erişim gibi bazı temel işlevleri kullanabilmeniz için kesinlikle gereklidir. Oturum yönetimi, sepet bilgilerinin korunması gibi işlevler bu çerezlerle sağlanır.
            </li>
            <li>
                <strong>Performans ve Analiz Çerezleri:</strong> Bu çerezler, Hizmetlerimizin nasıl kullanıldığı veya pazarlama kampanyalarımızın ne kadar etkili olduğu hakkında bilgi toplamak için kullanılır. Bu, web sitemizi ve uygulamamızı sizin için geliştirmemize yardımcı olur. (Örn: Google Analytics).
            </li>
            <li>
                <strong>İşlevsellik Çerezleri:</strong> Bu çerezler, yaptığınız seçimleri (kullanıcı adınız, diliniz veya bulunduğunuz bölge gibi) hatırlamak ve daha gelişmiş, kişisel özellikler sağlamak için kullanılır.
            </li>
             <li>
                <strong>Reklam ve Pazarlama Çerezleri (Eğer Kullanılıyorsa):</strong> Bu çerezler, pazarlama mesajlarını sizinle daha alakalı hale getirmek için kullanılır. [Eğer kullanılıyorsa, hangi servislerin kullanıldığı burada belirtilmelidir].
            </li>
        </ul>

        <h3 className="font-bold mt-6">4. Çerezleri Nasıl Kontrol Edebilirsiniz?</h3>
        <p>
            Çerezleri kabul etme veya reddetme hakkına sahipsiniz. Tarayıcı ayarlarınızı değiştirerek çerez tercihlerinizi yönetebilirsiniz. Çoğu tarayıcı, çerezleri otomatik olarak kabul eder, ancak isterseniz genellikle tarayıcınızın ayarlarını çerezleri reddedecek şekilde değiştirebilirsiniz.
        </p>
        <p>
            Zorunlu çerezleri reddetmeyi seçerseniz, web sitemizi ve uygulamamızı kullanmaya devam edebilirsiniz ancak bazı işlevlere ve alanlara erişiminiz kısıtlanabilir.
        </p>

        <h3 className="font-bold mt-6">5. Politika Değişiklikleri</h3>
        <p>
            Bu Çerez Politikasını zaman zaman güncelleyebiliriz. Değişiklik yaptığımızda, bu sayfanın başındaki "Son Güncelleme Tarihi"ni revize edeceğiz. Herhangi bir önemli değişiklik durumunda sizi bilgilendireceğiz.
        </p>

        <h3 className="font-bold mt-6">6. İletişim</h3>
        <p>
            Çerez kullanımımızla ilgili herhangi bir sorunuz varsa, lütfen bizimle iletişime geçin: [E-posta Adresiniz]
        </p>
      </div>
    </div>
  );
}
