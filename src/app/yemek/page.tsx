import type { Metadata } from 'next';
import { dishProvider } from '@/lib/dish-ai';
import { DishView } from '@/components/makul/DishView';

export const metadata: Metadata = {
  title: 'Yemek söyle',
  description: 'Yemeğini yaz ya da söyle; malzeme listesini, kişi başı maliyeti ve yaklaşık besin değerini gör.',
  alternates: { canonical: '/yemek' },
};

export default function Page() {
  return <DishView aiEnabled={dishProvider() !== null} />;
}
