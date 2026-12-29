import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { IzmarView } from '@/components/makul/IzmarView';
import data from '@/content/izmar.json';
import { catalog } from '@/lib/makul';
import type { IzmarRow } from '@/lib/makul/izmar';
import { themeColor } from '@/lib/sections';

export const viewport: Viewport = { themeColor: themeColor('kayisi') };
export const metadata: Metadata = {
  title: 'İZMAR fiyat denemesi',
  description: 'İzmir Büyükşehir Belediyesi’nin açık verisiyle fiyat denemesi.',
  robots: { index: false, follow: false },
};

/** Yalnızca örnek verili deneme sitesinde açılır */
export default function Page() {
  if (!catalog.isSample) notFound();
  return <IzmarView rows={data.items as IzmarRow[]} updatedAt={data.updatedAt} />;
}
