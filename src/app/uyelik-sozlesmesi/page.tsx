import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export default function UyelikSozlesmesiPage() {
  return (
    <div className="p-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <Link href="/profile" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground mb-6">
        <ChevronLeft className="w-4 h-4" />
        Profile Dön
      </Link>
      <h1 className="text-3xl font-black text-foreground mb-4">Üyelik Sözleşmesi</h1>
      <div className="prose prose-lg prose-p:text-muted-foreground prose-h2:text-foreground prose-h3:text-foreground prose-strong:text-foreground prose-ul:text-muted-foreground max-w-none bg-card border rounded-2xl p-8">
        <h2 className="text-xl font-bold border-b pb-2 mb-4">Lütfen Buraya Kendi Üyelik Sözleşmenizi Ekleyin</h2>
        <p>
          Bu belge, platformunuzu kullanan üyelerle aranızdaki hizmet şartlarını, hak ve sorumlulukları belirler. Bu, hem sizi hem de kullanıcılarınızı koruyan yasal bir metindir.
        </p>
        <p>
          Bu metni mutlaka bir hukuk danışmanıyla birlikte hazırlamanız ve bu dosyanın içine (`src/app/uyelik-sozlesmesi/page.tsx`) yapıştırmanız gerekmektedir.
        </p>
        <h3 className="font-bold mt-6">Sözleşmede Genellikle Bulunan Maddeler:</h3>
        <ul>
          <li><strong>Taraflar:</strong> Hizmeti sunan siz (Makul Market) ve hizmeti alan kullanıcı (Üye).</li>
          <li><strong>Sözleşmenin Konusu:</strong> Sunulan hizmetin tanımı (market fiyat karşılaştırma, tarif oluşturma vb.).</li>
          <li><strong>Üyelik Şartları:</strong> Kimlerin üye olabileceği, üyelik bilgilerinin doğruluğu gibi konular.</li>
          <li><strong>Tarafların Hak ve Yükümlülükleri:</strong> Kullanıcının platformu nasıl kullanması gerektiği, sizin hizmeti sunma yükümlülükleriniz.</li>
          <li><strong>Hizmetin Kapsamı ve Sınırları:</strong> Fiyat verilerinin doğruluğu, hizmet kesintileri gibi durumlardaki sorumluluk sınırları.</li>
          <li><strong>Fikri Mülkiyet:</strong> Platformdaki içeriklerin (tasarım, yazılım, tarifler) mülkiyet hakları.</li>
          <li><strong>Sözleşmenin Sonlandırılması:</strong> Üyeliğin hangi durumlarda sonlandırılabileceği.</li>
          <li><strong>Uyuşmazlıkların Çözümü:</strong> Anlaşmazlık durumunda hangi mahkemelerin yetkili olduğu.</li>
        </ul>
      </div>
    </div>
  );
}
