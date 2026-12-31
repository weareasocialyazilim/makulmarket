import type { Metadata, Viewport } from 'next';
import { PlanView } from '@/components/makul/PlanView';
import { themeColor } from '@/lib/sections';

export const viewport: Viewport = { themeColor: themeColor('marul') };
export const metadata: Metadata = {
  title: 'Haftalık plan',
  description: 'Yedi günün yemeklerini planla, ortak alışveriş listesini çıkar ve sepeti bütçene sığdır.',
  alternates: { canonical: '/plan' },
};

export default function Page() {
  return <PlanView />;
}
