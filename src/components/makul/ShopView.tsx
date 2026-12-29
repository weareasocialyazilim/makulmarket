'use client';

import { useState } from 'react';
import { catalog, formatCount, normalize, tl } from '@/lib/makul';
import { productWarnings } from '@/lib/makul/allergens';
import { AllergenNotice, WarningText } from './Allergens';
import { CATEGORIES } from './categories';
import { PlusIcon } from './icons';
import { useMakul } from './MakulProvider';
import { Page } from './Page';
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
    <Page
      zone={
        <>
          <h1>Alışveriş</h1>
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
        </>
      }
    >
      <PasteList />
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
                  {p.packLabel || 'Kilosu'}
                  {known.length > 1 && `, en pahalısı ${tl(Math.max(...known) * unit)}`}
                </small>
                <WarningText warnings={productWarnings(p.id, state.allergens)} />
              </div>
              <span className={`pr ${known.length ? '' : 'none'}`}>{known.length ? tl(Math.min(...known) * unit) : 'Fiyatı bilinmiyor'}</span>
              {count ? (
                <Stepper label={p.name} value={formatCount(catalog, p.id, count)} onChange={(d) => changeCount(p.id, d)} />
              ) : (
                <button type="button" className="ib" onClick={() => changeCount(p.id, 1)} aria-label={`${p.name} ekle`}><PlusIcon /></button>
              )}
            </li>
          );
        })}
        {!products.length && <li>“{find}” bulunamadı. Daha kısa yaz ya da reyonlara bak.</li>}
      </ul>
    </Page>
  );
}
