import type { Metadata, Viewport } from 'next';
import { dishProvider } from '@/lib/dish-ai';
import { DishView } from '@/components/makul/DishView';
import { themeColor } from '@/lib/sections';

export const viewport: Viewport = { themeColor: themeColor('lacivert') };
export const metadata: Metadata = {
  title: 'Yemek söyle',
  description: 'Yemeğini yaz ya da söyle; malzeme listesini, kişi başı maliyeti ve yaklaşık besin değerini gör.',
  alternates: { canonical: '/yemek' },
};

export default function Page() {
  return <DishView aiEnabled={dishProvider() !== null} />;
}
