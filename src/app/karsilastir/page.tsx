import type { Metadata, Viewport } from 'next';
import { CompareView } from '@/components/makul/CompareView';
import { themeColor } from '@/lib/sections';
import { PERSONAL } from '@/lib/seo';

export const viewport: Viewport = { themeColor: themeColor('buz') };
export const metadata: Metadata = {
  title: 'Marketleri karşılaştır',
  description: 'Sepetinin toplamını teslimat ücreti, minimum sepet ve ek ücretlerle birlikte karşılaştır.',
  alternates: { canonical: '/karsilastir' },
  robots: PERSONAL,
};

export default function Page() {
  return <CompareView />;
}
