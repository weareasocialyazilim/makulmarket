import type { Metadata } from 'next';
import { AccountView } from '@/components/makul/AccountView';

export const metadata: Metadata = {
  title: 'Hesabım',
  description: 'Alerjenlerini seç, hesabını ve adreslerini yönet.',
  alternates: { canonical: '/profil' },
};

export default function Page() {
  return <AccountView />;
}
