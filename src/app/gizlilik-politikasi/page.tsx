import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export default function GizlilikPolitikasiPage() {
  return (
    <div className="p-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <Link href="/profile" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground mb-6">
        <ChevronLeft className="w-4 h-4" />
        Profile Dön
      </Link>
      <h1 className="text-3xl font-black text-foreground mb-4">Gizlilik Politikası</h1>
      <div className="prose prose-lg prose-p:text-muted-foreground prose-h2:text-foreground prose-h3:text-foreground prose-strong:text-foreground prose-ul:text-muted-foreground max-w-none bg-card border rounded-2xl p-8">
        <h2 className="text-xl font-bold border-b pb-2 mb-4">Lütfen Buraya Kendi Gizlilik Politikanızı Ekleyin</h2>
        <p>
          Bu sayfa, kullanıcılarınıza verilerini nasıl topladığınız, kullandığınız ve koruduğunuz hakkında bilgi verdiğiniz yerdir.
          Bu metin yasal bir belge niteliği taşıdığından, bir hukuk danışmanından destek alarak kendi işletmenize özel bir metin hazırlamanız kritik öneme sahiptir.
        </p>
        <p>
          Hazırladığınız metni bu dosyanın içine (`src/app/gizlilik-politikasi/page.tsx`) yapıştırarak kullanıcılarınıza sunabilirsiniz.
        </p>
        <h3 className="font-bold mt-6">Örnek Olarak İçermesi Gereken Başlıklar:</h3>
        <ul>
          <li><strong>Toplanan Veri Türleri:</strong> Kayıt sırasında alınan (isim, e-posta), uygulama kullanımı sırasında toplanan (favori ürünler, oluşturulan tarifler) gibi verileri belirtin.</li>
          <li><strong>Verilerin Kullanım Amacı:</strong> Verileri neden topladığınızı açıklayın (örn: sipariş teslimatı, kişiselleştirilmiş tarif sunumu, bülten gönderimi).</li>
          <li><strong>Veri Paylaşımı ve Üçüncü Taraflar:</strong> Verileri hangi durumlarda ve kimlerle paylaştığınızı (veya paylaşmadığınızı) netleştirin.</li>
          <li><strong>Kullanıcı Hakları:</strong> Kullanıcıların KVKK veya GDPR kapsamındaki haklarını (veri silme, düzeltme, erişim vb.) nasıl kullanabileceklerini anlatın.</li>
          <li><strong>Çerez (Cookie) Kullanımı:</strong> Hangi çerezleri ne amaçla kullandığınızı açıklayın.</li>
          <li><strong>İletişim Bilgileri:</strong> Veri güvenliği ile ilgili sorular için kullanıcıların size nasıl ulaşabileceğini belirtin.</li>
        </ul>
      </div>
    </div>
  );
}
