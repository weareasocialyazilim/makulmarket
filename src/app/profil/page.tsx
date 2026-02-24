import type { Metadata } from 'next';
import ProfileView from "@/components/app/ProfileView";

export const metadata: Metadata = {
  title: 'Profilim',
  description: 'Kullanıcı profilinizi yönetin, sipariş geçmişinizi, favorilerinizi, adreslerinizi ve ayarlarınızı görüntüleyin.',
  alternates: {
    canonical: '/profil',
  },
};

export default function ProfilPage() {
  return (
    <div className="animate-in fade-in duration-500">
      <ProfileView />
    </div>
  );
}
