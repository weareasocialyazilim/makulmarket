'use client';

import { addProducts, catalog, inIzmir, shelfPrice, tl, unitPrice, type Product } from '@/lib/makul';
import { isShelfFood } from '@/lib/makul/allergens';
import { pictureOf } from '@/lib/makul/pictures';
import { AllergenNotice, ProductWarning } from './Allergens';
import Link from 'next/link';
import { BackLink } from './BackLink';
import { IzmirProduct } from './IzmirProduct';
import { useMakul } from './MakulProvider';
import { Money } from './Money';
import { Page } from './Page';
import { Picture } from './Picture';
import { PriceLine } from './PriceLine';
import { AreaPicker } from './PriceInfo';
import { AddButton, ProductCard, keepSize } from './ProductRow';

/** Tek ürün: hangi markette kaça, birim fiyatı ne, yerine ne alınabilir */
export function ProductView({ product, similar, markets }: { product: Product; similar: Product[]; markets: string[] }) {
  const { state } = useMakul();
  addProducts([product, ...similar], markets);
  if (inIzmir()) return <IzmirProduct id={product.id} name={product.name} />;
  const p = catalog.products[product.id];
  const offers = p.prices
    .flatMap((price, m) => (price == null ? [] : [{ m, price }]))
    .sort((a, b) => a.price - b.price);
  const none = catalog.markets.filter((_, m) => p.prices[m] == null).map((x) => x.name);
  const best = offers[0];
  const unit = best && unitPrice(p, best.price);

  return (
    <Page
      zone={
        <>
          <BackLink href="/alisveris" name="Alışveriş" />
          <h1 className="prod">{keepSize(p.name)}</h1>
          {best ? <div className="big"><Money value={shelfPrice(p, best.price)} /></div> : <p>Bu bölgede fiyatını bilmiyoruz.</p>}
          <p>
            {best && `${p.packLabel || 'Kilosu'}, en ucuzu ${catalog.markets[best.m].name}.`}
            {unit && ` ${unit[0].toLocaleUpperCase('tr')}${unit.slice(1)}.`}
          </p>
          {!p.brand && p.packLabel && <p>Marka seçmedin: her markette aynı boydaki en ucuz markayı sayarız.</p>}
          <div className="row"><AddButton id={p.id} big /></div>
        </>
      }
      side={
        <>
          <figure className="photo">
            <Picture product={p} size="full" first />
            {pictureOf(p) && <figcaption>Temsili fotoğraf. <Link href="/gorseller">Kaynağı</Link></figcaption>}
          </figure>
          {offers.length > 2 && <PriceLine exact shown points={offers.map((o) => ({ name: catalog.markets[o.m].name, value: shelfPrice(p, o.price) }))} />}
        </>
      }
    >
      <AreaPicker />
      {isShelfFood(p) && !state.allergens.length && <p className="algnote" role="note">Bu ürünün içindekiler ve alerjen bilgisi bizde yok. Etiketini kontrol et.</p>}
      <ProductWarning id={p.id} />
      <AllergenNotice />
      {offers.length > 0 && (
        <section>
          <h2>Marketlerdeki fiyatı</h2>
          <p className="sub">Teslimat ve ek ücretler dahil değil. Onları sepetinin toplamında görürsün.</p>
          <ul className="li offers">
            {offers.map(({ m, price }) => (
              <li key={m}>
                <div className="nm">
                  {catalog.markets[m].name}
                  <small>{price > best.price ? `${tl(shelfPrice(p, price) - shelfPrice(p, best.price))} fazla` : 'En ucuzu'}</small>
                </div>
                {p.links?.[m] && <a className="t" href={p.links[m]!} target="_blank" rel="noopener noreferrer" aria-label={`${catalog.markets[m].name} sayfasını aç`}>Markette aç</a>}
                <span className="pr"><Money value={shelfPrice(p, price)} /></span>
              </li>
            ))}
          </ul>
          {offers.some(({ m }) => p.titles?.[m]) && (
            <details>
              <summary>Marketlerdeki adları</summary>
              <ul className="names">{offers.map(({ m }) => p.titles?.[m] && <li key={m}><b>{catalog.markets[m].name}</b> {p.titles[m]}</li>)}</ul>
            </details>
          )}
          {none.length > 0 && <p className="sub">Satmayan ya da fiyatını bilmediğimiz: {none.join(', ')}.</p>}
        </section>
      )}
      {similar.length > 0 && (
        <section>
          <h2>{p.brand ? 'Yerine alabileceklerin' : 'Markasını kendin seç'}</h2>
          <ul className="shelf">{similar.map((x) => <ProductCard key={x.id} id={x.id} />)}</ul>
        </section>
      )}
    </Page>
  );
}
