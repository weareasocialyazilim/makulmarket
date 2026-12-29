import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { ProductView } from '@/components/makul/ProductView';
import { fullCatalog } from '@/lib/makul';
import { themeColor } from '@/lib/sections';
import { getShelf, marketIds } from '@/lib/server/shelf';

type Props = { params: Promise<{ id: string }> };

const find = (id: string) => (Object.hasOwn(fullCatalog.products, id) ? fullCatalog.products[id] : getShelf().get(id));

export const viewport: Viewport = { themeColor: themeColor('kayisi') };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = find(id);
  if (!p) return { title: 'Ürün bulunamadı' };
  return {
    title: p.name,
    description: `${p.name} fiyatını marketlerde karşılaştır ve sepetine ekle.`,
    alternates: { canonical: `/urun/${id}` },
  };
}

export default async function Page({ params }: Props) {
  const product = find((await params).id);
  if (!product) notFound();
  return <ProductView product={product} similar={getShelf().similar(product)} markets={marketIds()} />;
}
