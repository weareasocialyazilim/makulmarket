import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { IzmirProduct } from '@/components/makul/IzmirProduct';
import { ProductView } from '@/components/makul/ProductView';
import { JsonLd } from '@/components/JsonLd';
import { fullCatalog, shelfPrice, type Product } from '@/lib/makul';
import { isIzmarId } from '@/lib/makul/matching';
import { serves } from '@/lib/makul/view';
import { SITE } from '@/lib/seo';
import { themeColor } from '@/lib/sections';
import { getShelf, marketIds } from '@/lib/server/shelf';

type Props = { params: Promise<{ id: string }> };

const find = (id: string) => (Object.hasOwn(fullCatalog.products, id) ? fullCatalog.products[id] : getShelf().get(id));

/** Sayfa ilk açıldığında görünen fiyatlar: ilk bölgenin marketleri */
const offersOf = (p: Product) => p.prices.filter((x, i): x is number => x != null && serves(fullCatalog.markets[i].areas, fullCatalog.areas[0]));

export const viewport: Viewport = { themeColor: themeColor('kayisi') };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if (fullCatalog.isSample && isIzmarId(id)) return { title: 'İZMAR ürünü', robots: { index: false, follow: false } };
  const p = find(id);
  if (!p) return { title: 'Ürün bulunamadı' };
  return {
    title: `${p.name} fiyatı: marketlerde karşılaştır`,
    // Tek marketli ürün karşılaştırma sunmaz, aramalara girmesin
    ...(!fullCatalog.isSample && p.prices.filter((x) => x != null).length < 2 && { robots: { index: false, follow: true } }),
    description: `${p.name} fiyatını marketlerde karşılaştır ve sepetine ekle.`,
    alternates: { canonical: `/urun/${id}` },
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  // İZMAR'ın ürünleri tarayıcıdaki listeden açılır
  if (fullCatalog.isSample && isIzmarId(id)) return <IzmirProduct id={id} />;
  const product = find(id);
  if (!product) notFound();
  const offers = offersOf(product).map((x) => shelfPrice(product, x));
  return (
    <>
      {!fullCatalog.isSample && offers.length > 1 && (
        <JsonLd
          data={[{
            '@type': 'Product', name: product.name, url: `${SITE}/urun/${product.id}`, ...(product.brand && { brand: { '@type': 'Brand', name: product.brand } }),
            offers: { '@type': 'AggregateOffer', priceCurrency: 'TRY', lowPrice: Math.min(...offers).toFixed(2), highPrice: Math.max(...offers).toFixed(2), offerCount: offers.length },
          }]}
        />
      )}
      <ProductView product={product} similar={getShelf().similar(product)} markets={marketIds()} />
    </>
  );
}
