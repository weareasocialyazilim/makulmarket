import { NextResponse } from 'next/server';
import { fullCatalog } from '@/lib/makul';
import type { IzmirFile } from '@/lib/makul/izmir';
import { loadHal } from '@/lib/server/hal';
import { loadIzmar } from '@/lib/server/izmar';

export const dynamic = 'force-static';
/** Listeler en çok günde bir, biri İzmir'i açtığında yenilenir. Alınamazsa eski liste eski tarihiyle kalır */
export const revalidate = 86400;
/** Portalın istediği 10 saniyelik bekleme sığsın */
export const maxDuration = 60;

/** İzmir seçilince tarayıcının indirdiği iki açık liste. Yalnızca örnek verili deneme sitesinde vardır */
export async function GET() {
  if (!fullCatalog.isSample) return NextResponse.json({ error: 'not found' }, { status: 404 });
  const [izmar, hal] = await Promise.all([loadIzmar(), loadHal()]);
  return NextResponse.json({ ...izmar, hal } satisfies IzmirFile);
}
