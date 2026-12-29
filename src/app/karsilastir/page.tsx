import type { Metadata } from 'next';
import { CompareView } from '@/components/makul/CompareView';

export const metadata: Metadata = {
  title: 'Marketleri karşılaştır',
  description: 'Sepetinin toplamını teslimat ücreti, minimum sepet ve ek ücretlerle birlikte karşılaştır.',
  alternates: { canonical: '/karsilastir' },
};

export default function Page() {
  return <CompareView />;
}
