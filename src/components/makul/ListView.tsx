'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { catalog, formatCount, tl, type CartLine, unbroken } from '@/lib/makul';
import { AllergenNotice, ProductWarning } from './Allergens';
import { EmptyCart } from './EmptyCart';
import { BackLink } from './BackLink';
import { useMakul } from './MakulProvider';
import { Money } from './Money';
import { ListEnd, leaveFor } from './ListEnd';
import { WaitingPage } from './Waiting';
import { Page } from './Page';
import { UnpricedNote } from './PriceInfo';

const label = (x: CartLine) => `${catalog.products[x.product].name}: ${formatCount(catalog, x.product, x.count)}`;

export function ListView() {
  const { state, ready, update, cart, meals, choice, notify } = useMakul();
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator.share === 'function'), []);

  if (!ready) return <WaitingPage title="Listen" />;
  if (!cart.length) return <EmptyCart />;
  if (!choice) {
    return (
      <Page
        zone={
          <>
            <h1>Önce bir market seç</h1>
            <p>Sepetin değiştiyse seçtiğin market artık uygun olmayabilir.</p>
            <Link className="b" href="/karsilastir">Marketleri karşılaştır</Link>
          </>
        }
      />
    );
  }

  const separate = [...new Set(meals.flatMap((m) => m.own?.missing ?? []))];
  const text = [
    `Makul Market alışveriş listesi${catalog.isSample ? ' (örnek)' : ''}`,
    ...choice.orders.flatMap((o) => ['', catalog.markets[o.market].name, ...o.items.map((x) => `- ${label(x)}`)]),
    ...(choice.left.length ? ['', 'Kalanlar', ...choice.left.map((x) => `- ${label(x)}`)] : []),
    ...(separate.length ? ['', 'Ayrıca alınacaklar', ...separate.map((x) => `- ${x}`)] : []),
  ].join('\n');
  const items = choice.orders.flatMap((o) => o.items);
  const got = items.filter((x) => state.ticked.includes(x.product)).length;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      notify('Liste kopyalandı');
    } catch {
      notify('Kopyalanamadı. Listeyi seçip kendin kopyala.');
    }
  };
  const share = async () => {
    try {
      await navigator.share({ title: 'Alışveriş listesi', text });
    } catch (e) {
      if ((e as Error).name !== 'AbortError') notify('Paylaşılamadı, listeyi kopyalayabilirsin.');
    }
  };

  return (
    <Page
      zone={
        <>
          <BackLink href="/karsilastir" name="Marketler" />
          <h1>{choice.orders.map((o) => catalog.markets[o.market].name.replace(' ', '\u00a0')).join(' ve ')} listen</h1>
          <div className="big"><Money value={choice.orders.reduce((t, o) => t + o.total, 0)} /></div>
          {state.delivery && <p>Teslimat ve ek ücretler dahil.</p>}
          <div className="row">
            {canShare && <button type="button" className="b" onClick={share}>Listeyi paylaş</button>}
            <button type="button" className={canShare ? 'o' : 'b'} onClick={copy}>Listeyi kopyala</button>
          </div>
        </>
      }
    >
      <div className="say">
        <b>Sipariş verilmedi, ödeme alınmadı.</b>
        <p>
          {catalog.isSample
            ? 'Buradaki marketler örnek. Gerçek marketler eklendiğinde buradan seçtiğin marketin sitesine geçeceksin.'
            : 'Ürünleri seçtiğin marketin sitesinde sepete kendin eklersin.'}{' '}
          Teslimat saatini, minimum sepeti ve son ücreti market belirler.
        </p>
      </div>
      <div className="got">
        <b role="status">{got === items.length ? 'Hepsi alındı' : `${got}/${items.length} alındı`}</b>
        <div className="bar" aria-hidden="true"><i style={{ width: `${(got / items.length) * 100}%` }} /></div>
      </div>
      <ListEnd done={items.length > 0 && got === items.length} />
      <UnpricedNote cart={cart} />
      <AllergenNotice />
      {choice.orders.map((o) => (
        <section key={o.market}>
          <div className="head"><h2>{catalog.markets[o.market].name}</h2>{choice.orders.length > 1 && <span className="pr"><Money value={o.total} /></span>}</div>
          <p className="sub">
            {o.delivery
              ? `${o.delivery.option.name}, ${unbroken(o.delivery.option.time)}. Teslimat ${o.fee ? tl(o.fee) : 'ücretsiz'}${o.extraFee ? `, poşet ve hizmet ${tl(o.extraFee)}` : ''}.`
              : 'Mağazadan alacaksın.'}
          </p>
          {catalog.markets[o.market].url && (
            <div className="row acts">
              <a className="o" href={catalog.markets[o.market].url} target="_blank" rel="noopener noreferrer" onClick={() => leaveFor(catalog.markets[o.market].id)}>{catalog.markets[o.market].name} sitesine git</a>
            </div>
          )}
          <ul className="li">
            {o.items.map((x) => {
              const done = state.ticked.includes(x.product);
              return (
                <li key={x.product} className={done ? 'off' : ''}>
                  <label className="chk nm">
                    <input type="checkbox" checked={done} onChange={() => update((s) => ({ ticked: done ? s.ticked.filter((p) => p !== x.product) : [...s.ticked, x.product] }))} />
                    <span>
                      {catalog.products[x.product].name}
                      <small>
                        {formatCount(catalog, x.product, x.count)}
                        {catalog.products[x.product].titles?.[o.market] && <><br />{catalog.products[x.product].titles?.[o.market]}</>}
                      </small>
                      <ProductWarning id={x.product} />
                    </span>
                  </label>
                  {catalog.products[x.product].links?.[o.market] && (
                    <a className="t go-out" href={catalog.products[x.product].links![o.market]!} target="_blank" rel="noopener noreferrer" onClick={() => leaveFor(catalog.markets[o.market].id)} aria-label={`${catalog.products[x.product].name}, ${catalog.markets[o.market].name} sayfasını aç`}>Markette aç</a>
                  )}
                  <span className="num">{tl((catalog.products[x.product].prices[o.market] ?? 0) * x.count)}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {separate.length > 0 && (
        <section>
          <h2>Ayrıca alacakların</h2>
          <p className="sub">{separate.join(', ')}. Bunların fiyatını bilmiyoruz, toplama eklenmedi.</p>
        </section>
      )}
      {choice.left.length > 0 && (
        <section>
          <h2>Listede kalanlar</h2>
          <p className="sub">{choice.left.map(label).join(', ')}. Bu markette yok ve başka markette tek başına minimum sepete ulaşmıyor.</p>
        </section>
      )}
    </Page>
  );
}
