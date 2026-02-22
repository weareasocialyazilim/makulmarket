import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Gizlilik Politikası',
};

export default function GizlilikPolitikasiPage() {
  return (
    <div className="p-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <Link href="/profile" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground mb-6">
        <ChevronLeft className="w-4 h-4" />
        Profile Dön
      </Link>
      <h1 className="text-3xl font-black text-foreground mb-4">Gizlilik Politikası</h1>
      <div className="prose prose-lg prose-p:text-muted-foreground prose-h2:text-foreground prose-h3:text-foreground prose-strong:text-foreground prose-ul:text-muted-foreground max-w-none bg-card border rounded-2xl p-8">
        
        <p><strong>Yürürlülük Tarihi:</strong> [GG.AA.YYYY]</p>
        <p>
            Bu Gizlilik Politikası, [Şirket Adınız] ("biz", "bize" veya "bizim") olarak www.makulmarket.com web sitesini ("Site") ve Makul Market mobil uygulamasını ("Uygulama") (topluca "Hizmetler") kullandığınızda kişisel bilgilerinizi nasıl topladığımızı, kullandığımızı, ifşa ettiğimizi ve koruduğumuzu açıklamaktadır.
        </p>

        <h2 className="text-xl font-bold border-b pb-2 mb-4 mt-8">LÜTFEN DİKKAT: Bu Bir Şablondur</h2>
        <p className="font-bold text-destructive">
            Bu metin, yasal geçerliliği olan bir gizlilik politikası DEĞİLDİR. Yalnızca bir avukatın veya yasal danışmanın doldurması için hazırlanmış profesyonel bir şablondur. Platformunuzu canlıya almadan önce bu metni mutlaka bir hukuk uzmanıyla birlikte kendi iş modelinize ve yürürlükteki yasalara (KVKK, GDPR vb.) göre düzenlemelisiniz.
        </p>
        
        <h3 className="font-bold mt-6">1. Topladığımız Bilgiler</h3>
        <p>Sizden aşağıdaki türde bilgiler toplayabiliriz:</p>
        <ul>
            <li><strong>Kayıt Bilgileri:</strong> Bir hesap oluşturduğunuzda, adınız, soyadınız, e-posta adresiniz ve telefon numaranız gibi kişisel bilgilerinizi toplarız.</li>
            <li><strong>Kullanım Verileri:</strong> Hizmetlerimizi nasıl kullandığınıza dair bilgiler; favori ürünleriniz, oluşturduğunuz tarifler, arama geçmişiniz ve uygulama içi etkileşimleriniz gibi verileri içerir.</li>
            <li><strong>Konum Bilgileri:</strong> Size daha iyi hizmet sunabilmek amacıyla (örneğin, konuma özel fiyatlar göstermek için) izninizle konum bilgilerinizi toplayabiliriz.</li>
            <li><strong>Teknik Veriler:</strong> IP adresi, cihaz türü, işletim sistemi, tarayıcı türü gibi teknik veriler.</li>
        </ul>

        <h3 className="font-bold mt-6">2. Bilgileri Nasıl Kullanıyoruz?</h3>
        <p>Topladığımız bilgileri aşağıdaki amaçlarla kullanırız:</p>
        <ul>
            <li>Hizmetlerimizi sunmak, sürdürmek ve iyileştirmek.</li>
            <li>Hesabınızı yönetmek ve size müşteri desteği sağlamak.</li>
            <li>Deneyiminizi kişiselleştirmek; örneğin size özel tarifler sunmak.</li>
            <li>Hizmetlerimizdeki değişiklikler, güncellemeler veya güvenlik uyarıları hakkında sizi bilgilendirmek.</li>
            <li>Yasal yükümlülüklerimize uymak ve dolandırıcılığı önlemek.</li>
        </ul>

        <h3 className="font-bold mt-6">3. Bilgilerin Paylaşımı</h3>
        <p>
            Kişisel bilgilerinizi, yasal bir zorunluluk olmadıkça veya sizin açık rızanız bulunmadıkça üçüncü taraflarla pazarlama amacıyla paylaşmayız. Bilgilerinizi şu durumlarda paylaşabiliriz:
        </p>
        <ul>
            <li><strong>Hizmet Sağlayıcılar:</strong> Altyapımızı barındıran (hosting), analiz hizmetleri sunan veya müşteri hizmetleri sağlayan üçüncü taraf şirketlerle, yalnızca hizmetlerini yerine getirebilmeleri için gerekli olan ölçüde.</li>
            <li><strong>Yasal Gereklilikler:</strong> Yasal bir sürece uymak, devlet taleplerine yanıt vermek veya haklarımızı korumak için bilgilerinizi ifşa edebiliriz.</li>
        </ul>

        <h3 className="font-bold mt-6">4. Kullanıcı Olarak Haklarınız</h3>
        <p>
            İlgili veri koruma yasaları kapsamında aşağıdaki haklara sahipsiniz:
        </p>
        <ul>
            <li>Kişisel verilerinize erişme,</li>
            <li>Verilerinizin düzeltilmesini talep etme,</li>
            <li>Verilerinizin silinmesini talep etme ("unutulma hakkı"),</li>
            <li>Veri işlemeye itiraz etme,</li>
            <li>Veri taşınabilirliği hakkı.</li>
        </ul>
        <p>Bu haklarınızı kullanmak için lütfen aşağıdaki iletişim bilgileri üzerinden bizimle iletişime geçin.</p>

        <h3 className="font-bold mt-6">5. Veri Güvenliği</h3>
        <p>
            Kişisel bilgilerinizi yetkisiz erişime, değişikliğe, ifşaya veya imhaya karşı korumak için makul idari, teknik ve fiziksel güvenlik önlemleri alıyoruz. Ancak, internet üzerinden hiçbir aktarım yönteminin veya elektronik depolama yönteminin %100 güvenli olmadığını lütfen unutmayın.
        </p>

        <h3 className="font-bold mt-6">6. Bu Politikadaki Değişiklikler</h3>
        <p>
            Bu Gizlilik Politikasını zaman zaman güncelleyebiliriz. Politikada değişiklik yaptığımızda, bu sayfanın başındaki "Yürürlülük Tarihi"ni güncelleyeceğiz ve önemli değişiklikler olması durumunda sizi bilgilendireceğiz.
        </p>

        <h3 className="font-bold mt-6">7. İletişim</h3>
        <p>
            Bu Gizlilik Politikası veya veri uygulamalarımız hakkında sorularınız varsa, lütfen bizimle iletişime geçin:
        </p>
        <p>
            <strong>Veri Sorumlusu:</strong> [Veri Sorumlusunun Adı / Şirket Adı]<br/>
            <strong>E-posta:</strong> [E-posta Adresiniz]<br/>
            <strong>Adres:</strong> [Şirket Adresiniz]
        </p>
      </div>
    </div>
  );
}
