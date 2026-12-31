'use client';

import { useState } from 'react';
import { addProducts, catalog, formatCount, tl, type CartLine, type MarketQuote, type Product } from '@/lib/makul';
import { isShelfId } from '@/lib/makul/matching';
import { fetchInstead } from '@/lib/shelf-client';
import { ProductWarning } from './Allergens';
import { useMakul } from './MakulProvider';
import { Picture } from './Picture';
import { keepSize } from './ProductRow';

/** Markette olmayan markalı ürünün yerine orada satılan benzerleri. Kullanıcı seçmeden hiçbir şey değişmez */
export function Instead({ quote }: { quote: MarketQuote }) {
  const lines = quote.missing.filter((x) => isShelfId(x.product));
  return lines.map((x) => <Similar key={x.product} line={x} market={quote.market} />);
}

function Similar({ line, market }: { line: CartLine; market: number }) {
  const { swapItem } = useMakul();
  const [found, setFound] = useState<string[] | null>(null);
  const [status, setStatus] = useState<'' | 'busy' | 'failed'>('');
  const p = catalog.products[line.product];
  const shop = catalog.markets[market];
  const look = async () => {
    setStatus('busy');
    try {
      const r = await fetchInstead(p.id, shop.id);
      addProducts(r.products, r.markets);
      setFound(r.products.map((x) => x.id));
      setStatus('');
    } catch {
      setStatus('failed');
    }
  };
  // Boyu farklıysa aynı miktarı tutacak kadar paket sayılır
  const countOf = (x: Product) => (x.unit === p.unit ? Math.max(1, Math.ceil((line.count * p.pack) / x.pack - 1e-6)) : line.count);

  if (!found) {
    return (
      <div className="instead">
        <button type="button" className="o" disabled={status === 'busy'} onClick={look}>{status === 'busy' ? 'Benzerleri aranıyor' : `${p.name} yerine benzerini gör`}</button>
        {status === 'failed' && <p className="miss" role="alert">Benzerleri alınamadı. Bağlantını kontrol edip yeniden dene.</p>}
      </div>
    );
  }
  return (
    <div className="instead" role="status">
      {found.length ? <b>{p.name} yerine {shop.name} ürünleri</b> : <p>{shop.name} içinde {p.name} yerine geçecek bir ürün bulamadık.</p>}
      {found.length > 0 && (
        <ul className="li">
          {found.map((id) => {
            const x = catalog.products[id];
            const count = countOf(x);
            const cost = x.prices[market]! * count;
            const gap = cost - Math.min(...p.prices.filter((n): n is number => n != null)) * line.count;
            return (
              <li key={id} className="line">
                <Picture product={x} size="mini" />
                <div className="nm">
                  {keepSize(x.name)}
                  <small className="num">{formatCount(catalog, id, count)}, {tl(cost)}</small>
                  <small>{Math.abs(gap) < 0.005 ? 'Senin seçtiğinle aynı fiyat' : `Senin seçtiğinden ${tl(Math.abs(gap))} ${gap > 0 ? 'fazla' : 'az'}`}</small>
                  <ProductWarning id={id} />
                </div>
                <button type="button" className="o" aria-label={`${p.name} yerine ${x.name} al`} onClick={() => swapItem(p.id, id, count)}>Bunu al</button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
