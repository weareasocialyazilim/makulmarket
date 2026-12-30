import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { IzmirGate } from '@/components/makul/Izmir';
import { fullCatalog } from '@/lib/makul';
import { themeColor } from '@/lib/sections';

export const viewport: Viewport = { themeColor: themeColor('kayisi') };
export const metadata: Metadata = { title: 'İzmir’de gerçek fiyatlar', robots: { index: false, follow: false } };

/** Eskiden ayrı bir sayfaydı; şimdi siteyi İzmir'e geçirir. Paylaşılmış bağlantılar çalışsın diye duruyor */
export default function Page() {
  if (!fullCatalog.isSample) notFound();
  return <IzmirGate />;
}
