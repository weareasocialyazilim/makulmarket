import type { Metadata } from 'next';
import { ListView } from '@/components/makul/ListView';

export const metadata: Metadata = {
  title: 'Alışveriş listesi',
  description: 'Seçtiğin market için hazır alışveriş listesi.',
  alternates: { canonical: '/liste' },
};

export default function Page() {
  return <ListView />;
}
