import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { IzmarView } from '@/components/makul/IzmarView';
import { catalog } from '@/lib/makul';
import { themeColor } from '@/lib/sections';
import { loadHal } from '@/lib/server/hal';
import { loadIzmar } from '@/lib/server/izmar';

/** Listeler en çok günde bir, sayfa açıldığında yenilenir */
export const revalidate = 86400;
/** Portalın istediği 10 saniyelik bekleme sığsın */
export const maxDuration = 60;

export const viewport: Viewport = { themeColor: themeColor('kayisi') };
export const metadata: Metadata = {
  title: 'İZMAR’da kaça geliyor?',
  description: 'Bir yemek seç, İzmir Büyükşehir Belediyesi’nin yayımladığı açık fiyat listesiyle kaça geldiğini gör.',
  robots: { index: false, follow: false },
};

/** Yalnızca örnek verili deneme sitesinde açılır */
export default async function Page() {
  if (!catalog.isSample) notFound();
  const [{ updatedAt, items }, hal] = await Promise.all([loadIzmar(), loadHal()]);
  return <IzmarView rows={items} updatedAt={updatedAt} hal={hal} />;
}
