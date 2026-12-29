import type { Metadata } from 'next';
import { ShopView } from '@/components/makul/ShopView';

export const metadata: Metadata = {
  title: 'Alışveriş',
  description: 'Ürünleri ara, sepete ekle ve marketlerin toplamını karşılaştır.',
  alternates: { canonical: '/alisveris' },
};

export default function Page() {
  return <ShopView />;
}
