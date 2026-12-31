import 'server-only';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fullCatalog, type Product } from '@/lib/makul';
import { toShelf } from '@/lib/makul/price-feed';
import { sampleListings } from '@/lib/makul/sample-range';
import { createShelf, type Shelf } from '@/lib/makul/shelf';

let shelf: Shelf | null = null;

/** Bütün market ürünleri. İlk istekte kurulur, sunucu açık kaldıkça bellekte durur */
export function getShelf(): Shelf {
  if (shelf) return shelf;
  let products: Product[];
  if (fullCatalog.isSample) {
    products = toShelf(sampleListings(fullCatalog), fullCatalog.markets, { allowInternalGtin: true }).products;
  } else {
    // next.config.ts bu dosyayı sunucu paketine ekler
    const file = path.join(process.cwd(), 'src/generated/shelf.json');
    products = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Product[]) : [];
  }
  shelf = createShelf(products, fullCatalog);
  return shelf;
}
export const marketIds = () => fullCatalog.markets.map((m) => m.id);
