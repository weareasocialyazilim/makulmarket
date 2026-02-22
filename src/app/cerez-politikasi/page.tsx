import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export default function CerezPolitikasiPage() {
  return (
    <div className="p-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <Link href="/profile" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground mb-6">
        <ChevronLeft className="w-4 h-4" />
        Profile Dön
      </Link>
      <h1 className="text-3xl font-black text-foreground mb-4">Çerez Politikası</h1>
      <div className="prose prose-lg prose-p:text-muted-foreground prose-h2:text-foreground prose-h3:text-foreground prose-strong:text-foreground prose-ul:text-muted-foreground max-w-none bg-card border rounded-2xl p-8">
        <h2 className="text-xl font-bold border-b pb-2 mb-4">Lütfen Buraya Kendi Çerez Politikanızı Ekleyin</h2>
        <p>
          Bu sayfa, web sitenizin veya uygulamanızın kullandığı çerezler (cookies) hakkında kullanıcıları bilgilendirmek için kullanılır. Bu, yasal bir zorunluluktur (KVKK, GDPR).
        </p>
        <p>
          Hazırladığınız metni bu dosyanın içine (`src/app/cerez-politikasi/page.tsx`) yapıştırarak kullanıcılarınıza sunabilirsiniz. Bir hukuk danışmanından yardım almanız önerilir.
        </p>
        <h3 className="font-bold mt-6">Politikanızda Yer Alması Gerekenler:</h3>
        <ul>
          <li><strong>Çerez Nedir?:</strong> Çerezin ne olduğuna dair basit bir açıklama.</li>
          <li><strong>Kullandığımız Çerez Türleri:</strong>
            <ul>
              <li><strong>Zorunlu Çerezler:</strong> Oturumun açık kalmasını sağlayan, sepet bilgilerini tutan çerezler.</li>
              <li><strong>Performans ve Analitik Çerezler:</strong> Uygulama performansını ölçmek için kullandığınız (eğer kullanıyorsanız) Google Analytics gibi araçların çerezleri.</li>
              <li><strong>İşlevsel Çerezler:</strong> Kullanıcının dil tercihi gibi ayarlarını hatırlayan çerezler.</li>
            </ul>
          </li>
          <li><strong>Çerezleri Nasıl Kontrol Edebilirsiniz?:</strong> Kullanıcıların tarayıcı ayarlarından çerezleri nasıl yönetebileceğine dair bilgi.</li>
        </ul>
      </div>
    </div>
  );
}
