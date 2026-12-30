'use client';

import Link from 'next/link';
import { IZMIR, catalog, inIzmir, izmirData, shelfPrice, tl, unitPrice } from '@/lib/makul';
import { isShelfFood } from '@/lib/makul/allergens';
import { halPart } from '@/lib/makul/hal';
import { isIzmarId } from '@/lib/makul/matching';
import { pictureOf } from '@/lib/makul/pictures';
import { AllergenNotice, ProductWarning } from './Allergens';
import { BackLink } from './BackLink';
import { SwitchArea, dayOf } from './Izmir';
import { useMakul } from './MakulProvider';
import { Money } from './Money';
import { Page } from './Page';
import { Picture } from './Picture';
import { AreaPicker } from './PriceInfo';
import { AddButton, ProductCard, keepSize } from './ProductRow';
import { WaitingPage } from './Waiting';

/** İzmir'de ürün sayfası: tek market, karşılaştırma yok */
export function IzmirProduct({ id, name }: { id: string; name?: string }) {
  const { state, hydrated, ready, noPrices } = useMakul();
  if (!hydrated || (inIzmir() && !ready && !noPrices)) return <WaitingPage title={name ?? 'Ürün'} />;
  const p = catalog.products[id];
  if (!inIzmir() || !p) {
    // Ürün öbür listeye ait ya da yeni listede yok
    const other = isIzmarId(id) !== inIzmir();
    return (
      <Page
        zone={
          <>
            <BackLink href="/alisveris" name="Alışveriş" />
            <h1 className="prod">{name ? keepSize(name) : other ? 'Bu ürün İZMAR listesinden' : 'Bu ürün listede yok'}</h1>
            <p>{!other ? 'İZMAR’ın yeni listesinde bulunmuyor.' : inIzmir() ? 'Bu, örnek marketlerin ürünü. İzmir’de yalnızca İZMAR listesindeki ürünler var.' : 'Fiyatını görmek için bölgeni İzmir yap.'}</p>
            {other && <SwitchArea to={inIzmir() ? null : IZMIR} className="b">{inIzmir() ? 'Örnek marketlere dön' : 'İzmir’e geç'}</SwitchArea>}
          </>
        }
      />
    );
  }
  const price = p.prices[0];
  const unit = price != null && unitPrice(p, price);
  const world = izmirData();
  const hal = world && price == null ? halPart({ [id]: p.pack }, world.hal.prices).rows[0] : undefined;
  const similar = world?.shelf.similar(p) ?? [];
  return (
    <Page
      zone={
        <>
          <BackLink href="/alisveris" name="Alışveriş" />
          <h1 className="prod">{keepSize(p.name)}</h1>
          {price != null ? <div className="big"><Money value={shelfPrice(p, price)} /></div> : <p><b>İZMAR listesinde yok.</b></p>}
          {price != null && <p>{p.packLabel || 'Kilosu'}, İZMAR fiyatı.{unit && ` ${unit[0].toLocaleUpperCase('tr')}${unit.slice(1)}.`}</p>}
          {p.titles?.[0] && <p>Listedeki adı: {p.titles[0]}</p>}
          {hal && <p>Hal fiyatıyla {p.packLabel || '1 kg'} yaklaşık {tl(hal.cost)} ({dayOf(world!.hal.date)}). Hal fiyatı toptandır, markette genelde daha pahalıdır.</p>}
          <div className="row"><AddButton id={id} big /></div>
        </>
      }
      side={
        <figure className="photo">
          <Picture product={p} size="full" first />
          {pictureOf(p) && <figcaption>Temsili fotoğraf. <Link href="/gorseller">Kaynağı</Link></figcaption>}
        </figure>
      }
    >
      <AreaPicker />
      {isShelfFood(p) && !state.allergens.length && <p className="algnote" role="note">Bu ürünün içindekiler ve alerjen bilgisi bizde yok. Etiketini kontrol et.</p>}
      <ProductWarning id={id} />
      <AllergenNotice />
      {similar.length > 0 && (
        <section>
          <h2>Benzer ürünler</h2>
          <ul className="shelf">{similar.map((x) => <ProductCard key={x.id} id={x.id} />)}</ul>
        </section>
      )}
    </Page>
  );
}
