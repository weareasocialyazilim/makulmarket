import { NextResponse, type NextRequest } from 'next/server';
import { isCategory } from '@/lib/makul';
import type { ShelfSort } from '@/lib/makul/shelf';
import { getShelf, marketIds } from '@/lib/server/shelf';

const SORTS: ShelfSort[] = ['onerilen', 'fiyat', 'birim'];

/** Herkese açık ürün araması: yalnızca okur, kişisel bilgi almaz. `ids` verilirse arama yapmaz, `instead` ve `market` bir ürünün o marketteki benzerlerini verir */
export function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const shelf = getShelf();
  const ids = p.get('ids');
  const instead = p.get('instead');
  const cat = p.get('cat');
  const sort = p.get('sort') as ShelfSort;
  const page = Number(p.get('page') ?? 0);
  if ((cat && !isCategory(cat)) || (p.has('sort') && !SORTS.includes(sort)) || !Number.isInteger(page) || page < 0) {
    return NextResponse.json({ error: 'query' }, { status: 400 });
  }
  const products = instead != null ? shelf.insteadOf(instead, marketIds().indexOf(p.get('market') ?? '')) : ids != null ? shelf.byIds(ids.split(',')) : null;
  const found = products
    ? { total: products.length, products }
    : shelf.search({ text: p.get('q') ?? '', category: isCategory(cat) ? cat : undefined, staple: p.get('staple') ?? undefined, sort: sort ?? undefined, area: p.get('area') ?? undefined, page });
  return NextResponse.json(
    { markets: marketIds(), ...found },
    { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=600' } },
  );
}
