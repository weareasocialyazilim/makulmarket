import type { Metadata, Viewport } from 'next';
import { CartView } from '@/components/makul/CartView';
import { themeColor } from '@/lib/sections';
import { PERSONAL } from '@/lib/seo';

export const viewport: Viewport = { themeColor: themeColor('buz') };
export const metadata: Metadata = {
  title: 'Sepetin',
  description: 'Yemeklerden, haftalık plandan ve tek tek eklediğin ürünlerden oluşan ortak sepetin.',
  alternates: { canonical: '/sepet' },
  robots: PERSONAL,
};

export default function Page() {
  return <CartView />;
}
