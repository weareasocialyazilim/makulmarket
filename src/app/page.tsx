import type { Viewport } from 'next';
import { HomeView } from '@/components/makul/HomeView';
import { themeColor } from '@/lib/sections';

export const viewport: Viewport = { themeColor: themeColor('domates') };

export default function Page() {
  return <HomeView />;
}
