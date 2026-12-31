import type { Metadata, Viewport } from 'next';
import { AddListView } from '@/components/makul/AddListView';
import { themeColor } from '@/lib/sections';

export const viewport: Viewport = { themeColor: themeColor('kayisi') };
export const metadata: Metadata = {
  title: 'Listeni ekle',
  description: 'Alışveriş listeni yaz, fotoğrafını çek ya da söyle; ürünleri bulup sepetine ekleyelim.',
  alternates: { canonical: '/liste-ekle' },
};

export default function Page() {
  return <AddListView />;
}
