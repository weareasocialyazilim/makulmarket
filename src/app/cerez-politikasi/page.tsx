import type { Metadata } from 'next';
import { LegalPage } from '@/components/makul/LegalPage';

export const metadata: Metadata = { title: 'Çerezler', alternates: { canonical: '/cerez-politikasi' } };

export default function Page() {
  return (
    <LegalPage title="Çerezler ve cihazda saklama">
      <p>Reklam, analiz ya da izleme çerezi kullanmıyoruz.</p>
      <h2>Tarayıcıda sakladıklarımız</h2>
      <ul>
        <li><b>makulmarket-v1:</b> sepetin, market seçtiğin son dört sepet, planın, bütçen, evde var dediklerin ve alerjen seçimin. Sen silene kadar kalır.</li>
        <li><b>Oturum kaydı:</b> yalnızca hesabına girersen tutulur, çıkış yapınca silinir.</li>
        <li><b>Bekleyen doğrulama:</b> hesap açtığında yazdığın e-posta adresi, onaylayıp girene kadar.</li>
      </ul>
      <h2>Nasıl silerim?</h2>
      <p>Hesabım sayfasındaki “Hepsini sil” düğmesiyle ya da tarayıcının site verilerini temizleyerek.</p>
    </LegalPage>
  );
}
