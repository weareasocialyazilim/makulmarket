'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { catalog, engine, formatCount, fullCatalog, inIzmir, tl, tlRound, type MarketQuote, type SplitQuote, type When, unbroken } from '@/lib/makul';
import { EmptyCart } from './EmptyCart';
import { BackLink } from './BackLink';
import { pointsOf } from './HomeView';
import { CheckIcon } from './icons';
import { Instead } from './Instead';
import { CANNOT_SEND, useMakul } from './MakulProvider';
import { Journey } from './Journey';
import { Money } from './Money';
import { WaitingPage } from './Waiting';
import { Page } from './Page';
import { PriceLine } from './PriceLine';
import { PriceDate, UnpricedNote } from './PriceInfo';

const nameOf = (q: MarketQuote) => (q.rest ? `${q.info.name} ve ${catalog.markets[q.rest.market].name}` : q.info.name);
/** Bu tutarın altındaki kazanç için iki ayrı siparişe değmez */
const MIN_SPLIT_SAVING = 15;
/** Bu kadar market satırı açık durur, kalanı tek dokunuşla açılır */
const SHOWN = 5;
const TABLE = 4;
const TIMES: [When, string][] = [['any', 'Fark etmez'], ['now', 'Hemen'], ['slot', 'Randevulu']];

export function CompareView() {
  const { state, ready, update, choose: chooseMarket, cart, meals, quotes, quoteOptions } = useMakul();
  const router = useRouter();
  const [wide, setWide] = useState(false);
  const split = useMemo(() => (cart.length ? engine.split(cart, quoteOptions) : null), [cart, quoteOptions]);

  if (!ready) return <WaitingPage title="Marketler" step={2} />;
  if (!cart.length) return <EmptyCart />;
  if (inIzmir()) {
    return (
      <Page
        zone={
          <>
            <BackLink href="/sepet" name="Sepet" />
            <h1>Bu adres için tek market var</h1>
            <p>Şimdilik yalnızca İZMAR’ın gerçek fiyatlarını gösterebiliyoruz, bu yüzden karşılaştırma yok.</p>
            <Link className="b" href="/sepet">Sepete dön</Link>
          </>
        }
      />
    );
  }

  const timed = state.delivery && state.when !== 'any';
  const best = quotes[0];
  const orderable = quotes.filter((q) => q.status === 'ok');
  const wins = best.status === 'ok';
  const allPriced = cart.every((x) => engine.hasPrice(x.product));
  const servings = meals.reduce((t, m) => t + m.servings, 0);
  const splitSaving = wins && split ? best.comparable - split.total : 0;
  /** Hiçbir market sepeti eksiksiz veremiyorsa bölünmüş sipariş tek seçenektir, kazanç aranmaz */
  const onlySplit = !wins && split != null;
  const others = quotes.slice(wins ? 1 : 0).filter((q) => !isBad(q));
  /** Daha düşük görünen ama bu sepeti göndermeyen marketler, uygun olanların arasına karışmaz */
  const closed = quotes.filter(isBad);
  const why = [closed.some((q) => q.status === 'below-min') && 'Minimum sepeti tutmayan', closed.some((q) => q.status === 'no-time') && (state.when === 'now' ? 'hemen getirmeyen' : 'randevulu getirmeyen'), closed.some((q) => q.status === 'no-delivery') && 'teslimatı bilinmeyen'].filter(Boolean).join(' ya da ');
  const closedTitle = `${why[0]?.toLocaleUpperCase('tr')}${why.slice(1)} ${closed.length} market`;
  // Tek market fazla kaldıysa onu ayrıca saklamanın anlamı yok
  const shown = others.length > SHOWN + 1 ? others.slice(0, SHOWN) : others;
  const rest = others.slice(shown.length);
  const row = (q: MarketQuote) => <MarketRow key={q.info.id} quote={q} best={wins ? best.comparable : null} onChoose={() => choose(q.info.id)} />;
  const columns = quotes.slice(0, wide || quotes.length <= TABLE + 1 ? undefined : TABLE).map((q) => q.market);
  const away = fullCatalog.markets.filter((m) => !catalog.markets.some((x) => x.id === m.id)).map((m) => m.name);
  const choose = (choice: string) => {
    chooseMarket(choice);
    router.push('/liste');
  };

  return (
    <Page
      zone={
        <>
          <BackLink href="/sepet" name="Sepet" />
          <Journey step={2} />
          {/* Teslimatının türü bilinen market yoksa soru sonucu değiştirmez */}
          {state.delivery && catalog.markets.some((m) => m.delivery.some((d) => d.kind)) && (
            <div role="group" aria-labelledby="ne-zaman">
              <p id="ne-zaman"><b>Ne zaman lazım?</b></p>
              <div className="cats when">
                {TIMES.map(([id, name]) => <button type="button" key={id} aria-pressed={state.when === id} onClick={() => update({ when: id })}>{name}</button>)}
              </div>
            </div>
          )}
          {wins ? (
            <>
              <h1>{best.rest ? 'En uygunu ikisi birlikte: ' : 'En uygunu '}{nameOf(best).replace(' ', '\u00a0')}</h1>
              <div className="big"><Money value={best.comparable} /></div>
              <PriceDate market={best.info} />
              {!best.missing.length && (
                <p className="ok">
                  <CheckIcon size={19} />
                  {allPriced ? `${cart.length} ürünün hepsi var` : 'Fiyatı bilinen her ürün var'}
                  {allPriced && servings > 0 && !meals.some((m) => m.own?.missing.length) && !Object.keys(state.extra).length && `, porsiyon başı ${tlRound(best.comparable / servings)}`}
                </p>
              )}
              <PriceLine shown points={pointsOf(quotes)} />
            </>
          ) : onlySplit ? (
            <>
              <h1>Bu sepet iki marketten tamamlanıyor</h1>
              <div className="big"><Money value={split.total} /></div>
              <p>Hiçbir market hepsini tek siparişte veremiyor, ama ikiye bölünce eksiksiz geliyor. {splitText(split, state.delivery)}</p>
              <button type="button" className="b" onClick={() => choose('split')}>İki listeyi gör</button>
            </>
          ) : timed ? (
            <>
              <h1>{state.when === 'now' ? 'Bu sepeti hemen' : 'Bu sepeti randevuyla'} getiren market yok</h1>
              <p>Ürün ekleyerek minimum sepete ulaşabilir ya da başka zamanlara da bakabilirsin.</p>
              <button type="button" className="b" onClick={() => update({ when: 'any' })}>Zaman fark etmez</button>
              <Link className="o" href="/alisveris">Ürün ekle</Link>
            </>
          ) : (
            <>
              <h1>Sepetin tek siparişe henüz uygun değil</h1>
              <p>Ürün ekleyerek bir marketin minimum sepetine ulaş ya da mağazadan al.</p>
              <Link className="b" href="/alisveris">Ürün ekle</Link>
            </>
          )}
        </>
      }
      side={wins && (
        <>
          <MarketDetails quote={best} />
          {orderable.length === 1 && <p>{allPriced ? 'Bu sepeti' : 'Fiyatı bilinen ürünleri'} eksiksiz teslim edebilen tek seçenek.</p>}
          <button type="button" className="b" onClick={() => choose(best.info.id)}>{nameOf(best)} ile listemi hazırla</button>
        </>
      )}
    >
      <label className="sw">
        Eve teslim edilsin
        <input type="checkbox" role="switch" checked={state.delivery} onChange={(e) => update((s) => ({ delivery: e.target.checked, plan: { ...s.plan, log: null } }))} />
      </label>
      {catalog.isSample && <p className="sub">Bu marketler örnek, adresine gerçekte teslimat yapmaz.</p>}
      <UnpricedNote cart={cart} />
      {wins && split && splitSaving >= MIN_SPLIT_SAVING && (
        <section className="say">
          <b>İki markete bölersen {tlRound(splitSaving)} daha az</b>
          <p>{splitText(split, state.delivery)}</p>
          <button type="button" className="o" onClick={() => choose('split')}>İki listeyi gör</button>
        </section>
      )}
      {shown.map(row)}
      {rest.length > 0 && (
        <details className="more">
          <summary>Diğer {rest.length} market</summary>
          {rest.map(row)}
        </details>
      )}
      {closed.length > 0 && (wins ? (
        <details className="more">
          <summary>{closedTitle}</summary>
          {closed.map(row)}
        </details>
      ) : (
        <section>
          <h2>{closedTitle}</h2>
          {closed.map(row)}
        </section>
      ))}
      {away.length > 0 && <p className="sub away">Adresine hizmet vermeyen: {away.join(', ')}.</p>}
      {!!catalog.unavailable?.length && <p className="miss away">Bugün fiyatını alamadığımız: {catalog.unavailable.join(', ')}. Karşılaştırmaya girmiyor.</p>}

      <details>
        <summary>Ürün ürün fiyatlar</summary>
        <p className="sub">Her satırdaki en düşük fiyat koyu yazılır.{!wide && columns.length < quotes.length && ` En uygun ${columns.length} market görünüyor.`}</p>
        {quotes.length > TABLE + 1 && (
          <button type="button" className="t" onClick={() => setWide(!wide)}>{wide ? `En uygun ${TABLE} marketi göster` : `${quotes.length} marketin hepsini göster`}</button>
        )}
        <div className="scroll" tabIndex={0} role="region" aria-label="Ürün fiyat tablosu">
          <table>
            <thead>
              <tr><th scope="col">Ürün</th>{columns.map((m) => <th scope="col" key={m}>{catalog.markets[m].name}</th>)}</tr>
            </thead>
            <tbody>
              {cart.map((x) => (
                <tr key={x.product}>
                  <th scope="row">{catalog.products[x.product].name}<small>{formatCount(catalog, x.product, x.count)}</small></th>
                  {columns.map((m) => {
                    const price = catalog.products[x.product].prices[m];
                    return price == null ? (
                      <td className="miss" key={m}>Yok</td>
                    ) : (
                      <td className={price === engine.lowest(x.product) ? 'lo' : ''} key={m}>{tl(price * x.count).replace('\u00a0TL', '')}</td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </Page>
  );
}

const splitText = (split: SplitQuote, delivery: boolean) =>
  `${split.orders.map((x) => `${catalog.markets[x.market].name}: ${x.items.length} ürün ${tl(x.total)}`).join('. ')}. Toplam ${tl(split.total)}${
    delivery ? '. İki teslimatın ücretleri dahil, ikisi de minimum sepeti geçiyor' : ''
  }.`;

const isBad = (q: MarketQuote) => CANNOT_SEND.includes(q.status);

/** Toplamı oluşturan kalemler, eksikler ve teslimat seçenekleri */
function MarketDetails({ quote: q }: { quote: MarketQuote }) {
  const { state, update } = useMakul();
  const noDelivery = q.status === 'no-delivery';
  const noTime = q.status === 'no-time';
  const time = q.delivery && unbroken(q.delivery.option.time);
  return (
    <>
      <dl className="sums">
        {/* Ek ücret yoksa üstteki toplamın aynısıdır */}
        {Math.abs(q.total - q.subtotal) > 0.005 && <div><dt>Ürünler</dt><dd>{tl(q.subtotal)}</dd></div>}
        <div><dt>Teslimat</dt><dd>{!state.delivery ? 'Mağazadan alacaksın' : noDelivery ? 'Bilinmiyor' : noTime ? 'Bu zamanda yok' : q.fee ? tl(q.fee) : 'Ücretsiz'}</dd></div>
        {state.delivery && q.extraFee > 0 && <div><dt>Poşet ve hizmet</dt><dd>{tl(q.extraFee)}</dd></div>}
        {q.rest && !isBad(q) && <div><dt>{catalog.markets[q.rest.market].name} siparişi</dt><dd>{tl(q.rest.total)}</dd></div>}
      </dl>
      {isBad(q) && q.delivery && (
        <p className="miss">Minimum sepet {tlRound(q.delivery.option.min)}. Sipariş için {tl(q.delivery.short)} daha eklemelisin.</p>
      )}
      {noDelivery && <p className="miss">Bu marketin teslimat kuralını bilmiyoruz. Yalnızca mağazadan alırsan karşılaştırabiliriz.</p>}
      {noTime && <p className="miss">{state.when === 'now' ? 'Bu market hemen getirmiyor.' : 'Bu markette randevulu teslimat yok.'} “Fark etmez” seçersen öteki teslimatlarını görürsün.</p>}
      {isBad(q) && !q.items.length && <p className="miss">Sepetindeki ürünlerin hiçbiri bu markette yok.</p>}
      {q.missing.length > 0 && (
        <p className="miss">
          Eksik {q.missing.length} ürün: {q.missing.map((x) => catalog.products[x.product].name).join(', ')}.{' '}
          {q.rest
            ? `${catalog.markets[q.rest.market].name} üzerinden ${tl(q.rest.total)}${state.delivery ? ' (teslimatı dahil)' : ''}. ${isBad(q) ? '' : 'Toplama eklendi.'}`
            : 'Kalanı başka markette tek başına minimum sepete ulaşmıyor.'}
        </p>
      )}
      <Instead quote={q} />
      {q.rest && <PriceDate market={catalog.markets[q.rest.market]} named />}
      {q.options.length > 0 && (
        <details className="opts">
          <summary>Teslimat zamanı<b>{time ? time[0].toLocaleUpperCase('tr') + time.slice(1) : 'Seçenekler'}</b></summary>
          <ul>
            {q.options.map((x) => (
              <li key={x.index}>
                <label className="chk">
                  <input
                    type="radio"
                    name={`teslimat-${q.info.id}`}
                    checked={x.ok && x.index === q.delivery?.index}
                    disabled={!x.ok}
                    onChange={() => update((s) => ({ picked: { ...s.picked, [q.info.id]: x.index } }))}
                  />
                  <span>
                    {x.option.name}, {unbroken(x.option.time)}
                    <small>
                      Minimum sepet {tlRound(x.option.min)}<br />Ücret {tl(x.option.fee)}
                      {x.option.freeOver > 0 && <><br />{tlRound(x.option.freeOver)} üstü ücretsiz</>}
                      {x.option.freeOver > 0 && x.ok && x.fee > 0 && ` (${tlRound(x.option.freeOver - q.subtotal)} kaldı)`}
                    </small>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

function MarketRow({ quote: q, best, onChoose }: { quote: MarketQuote; best: number | null; onChoose: () => void }) {
  const { state, cart } = useMakul();
  const bad = isBad(q);
  const shown = q.rest && !bad ? q.comparable : q.total;
  // Eksik ürün ya da minimum sepet, fiyat düşük görünse de satırda yazar
  const problem =
    q.status === 'no-delivery' ? 'Teslimatı bilinmiyor'
      : q.status === 'no-time' ? (state.when === 'now' ? 'Hemen getirmiyor' : 'Randevulu teslimatı yok')
      : bad && q.delivery ? `Minimuma ${tlRound(q.delivery.short)} kaldı`
        : q.rest ? `${q.missing.length} ürün başka marketten` : null;
  return (
    <details className={`mk ${bad ? 'cant' : ''}`}>
      <summary>
        <span>
          <b>{q.info.name}</b>
          <PriceDate market={q.info} />
          {q.missing.length ? (
            <small className="lacks">Eksik: {q.missing.length > 1 ? `${q.missing.length} ürün` : catalog.products[q.missing[0].product].name}</small>
          ) : cart.every((x) => engine.hasPrice(x.product)) && <small className="full"><CheckIcon size={16} />Tam liste</small>}
          <small>
            {!state.delivery ? 'Mağazadan alacaksın' : q.delivery ? <>Teslimat {q.fee ? tl(q.fee) : 'ücretsiz'}<br />{q.delivery.option.time[0].toLocaleUpperCase('tr') + unbroken(q.delivery.option.time.slice(1))}</> : null}
          </small>
        </span>
        <span className="r">
          {q.items.length > 0 && <span className="pr"><Money value={shown} /></span>}
          {problem ? <span className="miss">{problem}</span> : best != null && <small>{tlRound(q.comparable - best)} fazla</small>}
        </span>
      </summary>
      <MarketDetails quote={q} />
      {q.status === 'no-delivery' || q.status === 'no-time' ? null : bad ? (
        <Link className="b" href="/alisveris">Ürün ekle</Link>
      ) : (
        <button type="button" className="b" onClick={onChoose}>{nameOf(q)} ile listemi hazırla</button>
      )}
    </details>
  );
}
