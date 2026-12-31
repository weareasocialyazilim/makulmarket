import type { Metadata } from 'next';
import { accountsEnabled } from '@/lib/account/client';
import { LegalPage } from '@/components/makul/LegalPage';

export const metadata: Metadata = { title: 'Çerezler', alternates: { canonical: '/cerez-politikasi' } };

export default function Page() {
  return (
    <LegalPage title="Çerezler ve cihazda saklama">
      <p>Reklam, analiz ya da izleme çerezi kullanmıyoruz.</p>
      <h2>Tarayıcıda sakladıklarımız</h2>
      <ul>
        <li><b>makulmarket-v1:</b> sepetin, seçtiğin market, siparişi verdiğini işaretlediğin an, market seçtiğin son dört sepet, planın, bütçen, evde var dediklerin, açık adresin ve alerjen seçimin. Sen silene kadar kalır.</li>
        <li><b>makulmarket-tema:</b> yalnızca koyu temayı açarsan tutulur, açık temaya dönünce silinir.</li>
        <li><b>makul-acildi:</b> logo açılışı yeniden oynamasın diye tutulur, sekmeyi kapatınca silinir.</li>
        <li><b>makul-markete-gitti:</b> bir marketin sitesine geçersen, dönünce siparişini sorabilmek için o marketi tutar. Cevap verince ya da sekmeyi kapatınca silinir.</li>
        {accountsEnabled && (
          <>
            <li><b>makulmarket-oturum:</b> yalnızca hesabına girersen tutulur, çıkış yapınca silinir.</li>
            <li><b>makulmarket-esitleme:</b> hesabınla en son eşitlenen sepet ve planın kopyası. Cihazlardaki değişiklikleri ayırt etmek için tutulur, hesabını silince silinir.</li>
          </>
        )}
      </ul>
      <h2>Nasıl silerim?</h2>
      <p>Hesabım sayfasındaki “Hepsini sil” düğmesiyle ya da tarayıcının site verilerini temizleyerek.</p>
    </LegalPage>
  );
}
