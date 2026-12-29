import type { Metadata, Viewport } from 'next';
import { ListView } from '@/components/makul/ListView';
import { themeColor } from '@/lib/sections';

export const viewport: Viewport = { themeColor: themeColor('buz') };
export const metadata: Metadata = {
  title: 'Alışveriş listesi',
  description: 'Seçtiğin market için hazır alışveriş listesi.',
  alternates: { canonical: '/liste' },
};

export default function Page() {
  return <ListView />;
}
