'use client';

import { useState } from 'react';
import { catalog, formatCount, normalize, tl } from '@/lib/makul';
import { productWarnings } from '@/lib/makul/allergens';
import { AllergenNotice, WarningText } from './Allergens';
import { CATEGORIES } from './categories';
import { useMakul } from './MakulProvider';
import { PasteList } from './PasteList';
import { Stepper } from './Stepper';

export function ShopView() {
  const { state, update, cart, changeCount } = useMakul();
  const [find, setFind] = useState('');
  const query = normalize(find.trim());
  const products = Object.values(catalog.products).filter((p) =>
    query ? normalize(p.name).includes(query) : state.category === 'hepsi' || p.category === state.category,
  );
  return (
    <div className="w page">
      <h1>Alışveriş</h1>
      <PasteList />
      <input className="sr" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Ürün ara: süt, domates, çay" aria-label="Ürün ara" autoComplete="off" />
      <div className="cats" role="group" aria-label="Reyonlar">
        {([['hepsi', 'Hepsi'], ...CATEGORIES] as const).map(([id, name]) => (
          <button
            type="button"
            key={id}
            aria-pressed={!query && state.category === id}
            onClick={() => {
              setFind('');
              update({ category: id });
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <AllergenNotice />
      <ul className="prods">
        {products.map((p) => {
          const known = p.prices.filter((x): x is number => x != null);
          const unit = p.packLabel ? 1 : 1 / p.pack;
          const count = cart.find((x) => x.product === p.id)?.count;
          return (
            <li key={p.id}>
              <div className="nm">
                {p.name}
                <small>
                  {p.packLabel || 'Tartılı'}
                  {known.length ? (
                    <>
                      , {tl(Math.min(...known) * unit)}{!p.packLabel && ' / kg'}
                      {known.length > 1 && <><br />en pahalısı {tl(Math.max(...known) * unit)}</>}
                    </>
                  ) : ', fiyatı bilinmiyor'}
                </small>
                <WarningText warnings={productWarnings(p.id, state.allergens)} />
              </div>
              {count ? (
                <Stepper label={p.name} value={formatCount(catalog, p.id, count)} onChange={(d) => changeCount(p.id, d)} />
              ) : (
                <button type="button" className="o" onClick={() => changeCount(p.id, 1)} aria-label={`${p.name} ekle`}>Ekle</button>
              )}
            </li>
          );
        })}
        {!products.length && <li>“{find}” bulunamadı. Daha kısa yaz ya da reyonlara bak.</li>}
      </ul>
    </div>
  );
}
