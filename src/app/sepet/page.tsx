import type { Metadata } from 'next';
import { CartView } from '@/components/makul/CartView';

export const metadata: Metadata = {
  title: 'Sepetin',
  description: 'Yemeklerden, haftalık plandan ve tek tek eklediğin ürünlerden oluşan ortak sepetin.',
  alternates: { canonical: '/sepet' },
};

export default function Page() {
  return <CartView />;
}
