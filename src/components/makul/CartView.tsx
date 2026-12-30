'use client';

import Link from 'next/link';
import { CATEGORIES, catalog, clampServings, engine, formatCount, tl, tlRound } from '@/lib/makul';
import { mealWarnings } from '@/lib/makul/allergens';
import { AllergenNotice, ProductWarning, WarningText } from './Allergens';
import { EmptyCart } from './EmptyCart';
import { Leftovers } from './Leftovers';
import { pointsOf } from './HomeView';
import { TrashIcon } from './icons';
import { useMakul } from './MakulProvider';
import { Journey } from './Journey';
import { Money } from './Money';
import { WaitingPage } from './Waiting';
import { Page } from './Page';
import { Picture } from './Picture';
import { PastBaskets } from './PastBaskets';
import { PriceLine } from './PriceLine';
import { keepSize } from './ProductRow';
import { Stepper } from './Stepper';

export function CartView() {
  const { state, ready, update, undoable, remove, cart, meals, quotes, quoteOptions, changeCount, choice, orderedAt } = useMakul();
  if (!ready) return <WaitingPage title="Sepetin" step={1} />;
  const home = state.atHome.filter((p) => meals.some((m) => engine.ingredientsOf(m).some((i) => i.product === p)));
  if (!cart.length && !home.length) return <EmptyCart />;

  const best = quotes[0];
  const whole = engine.bestTotal(cart, quoteOptions, quotes);
  /** Üstteki toplamı oluşturan siparişler: her satır alınacağı marketin fiyatını gösterir */
  const orders = whole?.split?.orders ?? (best?.status === 'ok' ? [best, ...(best.rest ? [best.rest] : [])] : []);
  return (
    <Page
      zone={
        <>
          {cart.length > 0 && <Journey step={orderedAt ? 3 : choice ? 2 : 1} />}
          <h1>Sepetin</h1>
          {whole && <div className="big"><Money value={whole.total} /></div>}
          <p>
            {cart.length} ürün.{' '}
            {best?.status === 'ok' && `En uygunu ${best.info.name}${best.rest ? `, orada olmayanlar ${catalog.markets[best.rest.market].name} siparişinde` : ''}${state.delivery ? ', teslimat ve ek ücretler dahil' : ''}.`}
            {whole?.split && `Hepsi tek markette yok, ${whole.split.orders.map((x) => catalog.markets[x.market].name).join(' ve ')} birlikte tamamlıyor${state.delivery ? '. Teslimat ve ek ücretler dahil' : ''}.`}
            {!whole && best?.status === 'below-min' && best.delivery && `En yakın marketin minimum sepetine ${tlRound(best.delivery.short)} kaldı.`}
          </p>
        </>
      }
      side={
        <>
          <PriceLine shown points={pointsOf(quotes)} />
          {cart.length > 0 && <Link className="b" href="/karsilastir">Marketleri karşılaştır</Link>}
        </>
      }
    >
      {meals.length > 0 && (
        <section>
          <h2>Yemekler</h2>
          <ul className="li">
            {state.meals.map((m, i) => (
              <li key={`${m.recipe}-${i}`} className="line">
                <div className="nm">
                  {engine.dishOf(m).name}
                  {m.own && m.own.missing.length > 0 && <small>{`Ayrıca alman gereken: ${m.own.missing.join(', ')}`}</small>}
                  <WarningText warnings={mealWarnings(engine, m, state.allergens)} unverified={Boolean(m.own)} />
                </div>
                <span className="pair">
                <button type="button" className="bin" aria-label={`${engine.dishOf(m).name} yemeğini çıkar`} onClick={() => undoable((s) => ({ meals: s.meals.filter((_, j) => j !== i) }), `${engine.dishOf(m).name} çıkarıldı`)}>
                  <TrashIcon size={21} />
                </button>
                <Stepper
                  label={`${engine.dishOf(m).name} kişi sayısını`}
                  value={`${m.servings} kişi`}
                  onChange={(d) => update((s) => ({ meals: s.meals.map((x, j) => (j === i ? { ...x, servings: clampServings(x.servings + d) } : x)) }))}
                />
                </span>
              </li>
            ))}
            {state.plan.inCart && (
              <li>
                <div className="nm">Haftalık plan<small>{engine.planMeals(state.plan).length} yemek, {state.plan.servings} kişi</small></div>
                <span className="pair">
                  <Link className="t" href="/plan">Düzenle</Link>
                  <button type="button" className="t" aria-label="Haftalık planı çıkar" onClick={() => undoable((s) => ({ plan: { ...s.plan, inCart: false } }), 'Haftalık plan sepetten çıkarıldı')}>Çıkar</button>
                </span>
              </li>
            )}
          </ul>
        </section>
      )}
      {CATEGORIES.map(([id, name]) => {
        const lines = cart.filter((x) => catalog.products[x.product].category === id);
        if (!lines.length) return null;
        return (
          <section key={id}>
            <h2>{name}</h2>
            <ul className="li">
              {lines.map((x) => {
                const p = catalog.products[x.product];
                const from = orders.find((o) => o.items.some((y) => y.product === x.product));
                const price = from ? p.prices[from.market] : null;
                return (
                  <li key={x.product} className="line">
                    <Picture product={p} size="mini" />
                    <div className="nm">
                      <Link href={`/urun/${p.id}`}>{keepSize(p.name)}</Link>
                      <small>{x.for.length > 2 ? `${x.for.length} yemek için` : x.for.length ? `${x.for.join(', ')} için` : 'Sen ekledin'}</small>
                      {price != null && <small className="num">{tl(price * x.count)}{orders.length > 1 && `, ${catalog.markets[from!.market].name}`}</small>}
                      <ProductWarning id={p.id} />
                    </div>
                    <span className="pair">
                      <button type="button" className="bin" aria-label={`${p.name} ürününü çıkar`} onClick={() => remove(p.id)}><TrashIcon size={21} /></button>
                      <Stepper label={p.name} value={formatCount(catalog, p.id, x.count)} onChange={(d) => (x.count + d <= 0 ? remove(p.id) : changeCount(p.id, d))} />
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <AllergenNotice />
      <Leftovers
        meals={meals}
        cart={cart}
        servings={state.meals[0]?.servings ?? state.plan.servings}
        onAdd={(meal) => update((s) => ({ meals: [...s.meals, meal] }))}
      />
      {home.length > 0 && (
        <section>
          <h2>Evde var dediklerin</h2>
          <ul className="li">
            {home.map((p) => (
              <li key={p}>
                <div className="nm">{catalog.products[p].name}</div>
                <button type="button" className="t" aria-label={`${catalog.products[p].name} sepete ekle`} onClick={() => update((s) => ({ atHome: s.atHome.filter((x) => x !== p), plan: { ...s.plan, log: null } }))}>
                  Sepete ekle
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <PastBaskets />
      <button
        type="button"
        className="t"
        onClick={() => {
          undoable((s) => ({ meals: [], extra: {}, choice: null, picked: {}, ticked: [], plan: { ...s.plan, inCart: false } }), 'Sepet boşaltıldı');
          window.scrollTo(0, 0);
        }}
      >
        Sepeti boşalt
      </button>
    </Page>
  );
}
