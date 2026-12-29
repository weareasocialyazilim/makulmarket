import type { Metadata, Viewport } from 'next';
import { ShopView } from '@/components/makul/ShopView';
import { themeColor } from '@/lib/sections';

export const viewport: Viewport = { themeColor: themeColor('kayisi') };
export const metadata: Metadata = {
  title: 'Alışveriş',
  description: 'Ürünleri ara, sepete ekle ve marketlerin toplamını karşılaştır.',
  alternates: { canonical: '/alisveris' },
};

export default function Page() {
  return <ShopView />;
}
