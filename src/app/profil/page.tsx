import type { Metadata } from 'next';
import { AccountView } from '@/components/makul/AccountView';
import { PERSONAL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Hesabım',
  description: 'Alerjenlerini, adresini, temanı ve hesabını yönet.',
  alternates: { canonical: '/profil' },
  robots: PERSONAL,
};

export default function Page() {
  return <AccountView />;
}
