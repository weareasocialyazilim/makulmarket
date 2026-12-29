'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { catalog, engine, formatCount, tl, tlRound, type MarketQuote, type SplitQuote } from '@/lib/makul';
import { EmptyCart } from './EmptyCart';
import { useMakul } from './MakulProvider';
import { UnpricedNote } from './PriceInfo';

const nameOf = (q: MarketQuote) => (q.rest ? `${q.info.name} ve ${catalog.markets[q.rest.market].name}` : q.info.name);
/** Bu tutarın altındaki kazanç için iki ayrı siparişe değmez */
const MIN_SPLIT_SAVING = 15;

export function CompareView() {
  const { state, ready, update, choose: chooseMarket, cart, meals, quotes, quoteOptions } = useMakul();
  const router = useRouter();
  const split = useMemo(() => (cart.length ? engine.split(cart, quoteOptions) : null), [cart, quoteOptions]);

  if (!ready) return <div className="w page wait" aria-busy="true"><h1>Marketler</h1></div>;
  if (!cart.length) return <EmptyCart />;

  const best = quotes[0];
  const orderable = quotes.filter((q) => q.status === 'ok');
  const worst = orderable[orderable.length - 1];
  const wins = best.status === 'ok';
  const allPriced = cart.every((x) => engine.hasPrice(x.product));
  const servings = meals.reduce((t, m) => t + m.servings, 0);
  const splitSaving = wins && split ? best.comparable - split.total : 0;
  /** Hiçbir market sepeti eksiksiz veremiyorsa bölünmüş sipariş tek seçenektir, kazanç aranmaz */
  const onlySplit = !wins && split != null;
  const choose = (choice: string) => {
    chooseMarket(choice);
    router.push('/liste');
  };

  return (
    <div className="w page">
      <div className="top">
        <div>
          <Link className="back" href="/sepet">Sepete dön</Link>
          <h1>
            {wins
              ? best.rest ? `${nameOf(best)} birlikte en uygunu` : `${best.info.name} bu sepette en uygunu`
              : onlySplit ? 'Bu sepet iki marketten tamamlanıyor' : 'Sepetin tek siparişe henüz uygun değil'}
          </h1>
          <p>
            {cart.length} ürün.{' '}
            {wins
              ? orderable.length > 1
                ? `Sipariş verebileceğin en pahalı seçenekten ${tlRound(worst.comparable - best.comparable)} daha az. `
                : `${allPriced ? 'Bu sepeti' : 'Fiyatı bilinen ürünleri'} eksiksiz teslim edebilen tek seçenek. `
              : onlySplit
                ? 'Hiçbir market hepsini tek siparişte veremiyor, ama ikiye bölünce eksiksiz geliyor. '
                : 'Ürün ekleyerek bir marketin minimum sepetine ulaş ya da mağazadan al.'}
            {wins && allPriced && servings > 0 && !Object.keys(state.extra).length && `Porsiyon başı ${tlRound(best.comparable / servings)}.`}
          </p>
        </div>
        <label className="chk">
          <input type="checkbox" checked={state.delivery} onChange={(e) => update((s) => ({ delivery: e.target.checked, plan: { ...s.plan, log: null } }))} />
          Eve teslim edilsin
        </label>
      </div>

      <UnpricedNote cart={cart} />
      {onlySplit && <SplitOffer split={split} title={`İki siparişle toplam ${tl(split.total)}`} onChoose={() => choose('split')} />}
      {quotes.map((q, i) => (
        <div key={q.info.id}>
          <MarketRow allPriced={allPriced} quote={q} best={i === 0 && wins} onChoose={() => choose(q.info.id)} />
          {i === 0 && wins && split && splitSaving >= MIN_SPLIT_SAVING && (
            <SplitOffer split={split} title={`İki markete bölersen ${tlRound(splitSaving)} daha az`} onChoose={() => choose('split')} />
          )}
        </div>
      ))}

      <details>
        <summary>Ürün ürün fiyatlar</summary>
        <p className="sub">Her satırdaki en düşük fiyat koyu yazılır.</p>
        <div className="scroll" tabIndex={0} role="region" aria-label="Ürün fiyat tablosu">
          <table>
            <thead>
              <tr><th scope="col">Ürün</th>{catalog.markets.map((m) => <th scope="col" key={m.id}>{m.name}</th>)}</tr>
            </thead>
            <tbody>
              {cart.map((x) => (
                <tr key={x.product}>
                  <th scope="row">{catalog.products[x.product].name}<small>{formatCount(catalog, x.product, x.count)}</small></th>
                  {catalog.products[x.product].prices.map((price, m) =>
                    price == null ? (
                      <td className="miss" key={m}>Yok</td>
                    ) : (
                      <td className={price === engine.lowest(x.product) ? 'lo' : ''} key={m}>{tl(price * x.count).replace(' TL', '')}</td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

function SplitOffer({ split, title, onChoose }: { split: SplitQuote; title: string; onChoose: () => void }) {
  const { state } = useMakul();
  return (
    <section className="say">
      <b>{title}</b>
      <p>
        {split.orders.map((x) => `${catalog.markets[x.market].name}: ${x.items.length} ürün, ${tl(x.total)}`).join('. ')}. Toplam{' '}
        {tl(split.total)}
        {state.delivery && ', iki teslimatın ücretleri dahil. İkisi de minimum sepeti geçiyor'}.
      </p>
      <button type="button" className="o" onClick={onChoose}>İki listeyi gör</button>
    </section>
  );
}

function MarketRow({ quote: q, best, allPriced, onChoose }: { quote: MarketQuote; allPriced: boolean; best: boolean; onChoose: () => void }) {
  const { state, update } = useMakul();
  const noDelivery = q.status === 'no-delivery';
  const bad = q.status === 'below-min' || noDelivery;
  return (
    <section className={`mk ${best ? 'best' : ''} ${bad ? 'bad' : ''}`}>
      <div>
        <h2>{q.info.name}</h2>
        <dl>
          <div><dt>Ürünler</dt><dd>{tl(q.subtotal)}</dd></div>
          {state.delivery ? (
            <>
              <div><dt>Teslimat</dt><dd>{noDelivery ? 'Bilinmiyor' : q.fee ? tl(q.fee) : 'Ücretsiz'}</dd></div>
              {q.extraFee > 0 && <div><dt>Poşet ve hizmet</dt><dd>{tl(q.extraFee)}</dd></div>}
            </>
          ) : (
            <div><dt>Teslimat</dt><dd>Mağazadan alacaksın</dd></div>
          )}
        </dl>
        {bad && q.delivery && (
          <p className="miss">Minimum sepet {tlRound(q.delivery.option.min)}. Sipariş için {tl(q.delivery.short)} daha eklemelisin.</p>
        )}
        {noDelivery && <p className="miss">Bu marketin teslimat kuralını bilmiyoruz. Yalnızca mağazadan alırsan karşılaştırabiliriz.</p>}
        {bad && !q.items.length && <p className="miss">Sepetindeki ürünlerin hiçbiri bu markette yok.</p>}
        {q.missing.length > 0 ? (
          <p className="miss">
            Eksik {q.missing.length} ürün: {q.missing.map((x) => catalog.products[x.product].name).join(', ')}.{' '}
            {q.rest
              ? `${catalog.markets[q.rest.market].name} üzerinden ${tl(q.rest.total)}${state.delivery ? ', teslimatı dahil' : ''}. ${bad ? '' : 'Toplama eklendi.'}`
              : 'Kalanı başka markette tek başına minimum sepete ulaşmıyor.'}
          </p>
        ) : (
          <small>{allPriced ? 'Sepetteki her ürün var' : 'Fiyatı bilinen her ürün var'}</small>
        )}
      </div>
      <div className="r"><span className="tag">{tl(q.rest && !bad ? q.comparable : q.total)}</span></div>
      {q.options.length > 0 && (
        <ul className="act dl">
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
                  {x.option.name}, {x.option.time}
                  <small>
                    Minimum {tlRound(x.option.min)}, ücret {tl(x.option.fee)}
                    {x.option.freeOver > 0 && `, ${tlRound(x.option.freeOver)} üstü ücretsiz`}
                    {x.option.freeOver > 0 && x.ok && x.fee > 0 && ` (${tlRound(x.option.freeOver - q.subtotal)} kaldı)`}
                  </small>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
      <div className="act">
        {noDelivery ? null : bad ? (
          <Link className="o" href="/alisveris">Ürün ekle</Link>
        ) : (
          <button type="button" className={best ? 'b' : 'o'} onClick={onChoose}>{nameOf(q)} seç</button>
        )}
      </div>
    </section>
  );
}
