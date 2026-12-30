'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { DAYS, IZMIR, catalog, clampServings, engine, formatAmount, inIzmir, recipes, tl, tlRound } from '@/lib/makul';
import { mealWarnings, productWarnings } from '@/lib/makul/allergens';
import { nutritionPerPerson } from '@/lib/makul/nutrition';
import { mealOf, totalAmounts, type Menu } from '@/lib/makul/pages';
import { AllergenNotice, WarningText } from './Allergens';
import { MissingNote, SwitchArea, missingOf } from './Izmir';
import { useMakul } from './MakulProvider';
import { Money } from './Money';
import { Page } from './Page';
import { Stepper } from './Stepper';

/** Yemek sepetteyse sepetteki, değilse en son seçilen kişi sayısı. Sayaç ve malzeme listesi aynı sayıyı kullanır */
function useServings(id: string) {
  const { state } = useMakul();
  const added = state.meals.find((m) => m.recipe === id);
  return { added, servings: added?.servings ?? state.servings };
}

/** Yemek sayfasındaki malzemeler, seçilen kişi sayısına göre */
export function DishIngredients({ id }: { id: string }) {
  const { servings } = useServings(id);
  const { ready } = useMakul();
  return (
    <>
      <p className="sub" role="status">{servings} kişilik</p>
      <ul className="li">
        {engine.ingredientsOf(mealOf(id, servings)).map((i) => (
          <li key={i.product}>
            <div className="nm">{catalog.products[i.product].name}{ready && inIzmir() && !engine.hasPrice(i.product) && <small>İZMAR listesinde yok</small>}<IngredientWarning id={i.product} /></div>
            <span className="num">{formatAmount(catalog, i.product, i.amount)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function OpenDish({ id }: { id: string }) {
  const { draftDish, update, notify } = useMakul();
  const router = useRouter();
  const { added, servings } = useServings(id);
  const change = (d: number) => {
    const next = clampServings(servings + d);
    update((s) => ({ servings: next, meals: s.meals.map((m) => (m.recipe === id ? { ...m, servings: next } : m)) }));
  };
  return (
    <>
      <Stepper label="Kişi sayısını" value={`${servings} kişi`} onChange={change} />
      {added
        ? <Link className="b" href="/sepet">Sepete git</Link>
        : <button type="button" className="b" onClick={() => { update((s) => ({ meals: [...s.meals, mealOf(id, servings)] })); notify(`${recipes[id].name} sepete eklendi`); }}>Malzemeleri sepete ekle</button>}
      {!added && <button type="button" className="t" onClick={() => { draftDish(id); router.push('/yemek'); }}>Evde olanları işaretle</button>}
      {catalog.isSample && <SwitchArea to={IZMIR}>İzmir’deki gerçek fiyatını gör</SwitchArea>}
    </>
  );
}

/** Seçili alerjenlere göre uyarı; seçim yoksa hiçbir şey yazmaz */
export function DishWarnings({ ids }: { ids: string[] }) {
  const { state } = useMakul();
  const all = ids.flatMap((id) => mealWarnings(engine, mealOf(id), state.allergens));
  const unique = all.filter((w, i) => all.findIndex((x) => x.allergen === w.allergen && x.level === w.level) === i);
  return <WarningText warnings={unique} />;
}
export function IngredientWarning({ id }: { id: string }) {
  const { state } = useMakul();
  return <WarningText warnings={productWarnings(id, state.allergens)} />;
}

/** Fiyat yalnızca gerçek veriyle yazılır */
export function DishCost({ id }: { id: string }) {
  const { state, ready } = useMakul();
  const { servings } = useServings(id);
  if (inIzmir()) {
    if (!ready) return null;
    const meal = mealOf(id, servings);
    const each = engine.costPerPerson(meal);
    return (
      <>
        {each > 0 && <p className="cost"><span className="pr"><Money round value={each} /></span><span className="sub">kişi başı, {servings} kişi için yemeğe giren kısım {tl(each * servings)}. Paketleri alırsan tutarı sepette görürsün.</span></p>}
        <MissingNote needs={missingOf(meal)} some={each > 0} servings={servings} />
      </>
    );
  }
  if (catalog.isSample || !engine.isPriced(mealOf(id))) return null;
  return <p>Kişi başı yaklaşık {tlRound(engine.costPerPerson(mealOf(id)))}{state.area ? ` (${state.area})` : ''}.</p>;
}

/** Haftalık menü ve iftar menüsü */
export function MenuView({ menu, crumbs }: { menu: Menu; crumbs: ReactNode }) {
  const { undoable, notify, update } = useMakul();
  const router = useRouter();
  const [servings, setServings] = useState(menu.servings);
  const meals = menu.days.flat().map((id) => mealOf(id, servings));
  const usePlan = () => {
    undoable((s) => ({ plan: { ...s.plan, days: menu.days.map(([id]) => id), servings, swaps: [], log: null } }), 'Haftalık planın bu menüyle değişti');
    router.push('/plan');
  };
  return (
    <Page
      zone={
        <>
          {crumbs}
          <h1 className="prod">{menu.title}</h1>
          <p>{menu.intro}</p>
          {menu.iftar
            ? <div className="row"><Stepper label="Kişi sayısını" value={`${servings} kişi`} onChange={(d) => setServings(clampServings(servings + d))} /></div>
            : <div className="row"><button type="button" className="b" onClick={usePlan}>Bu planı kullan</button></div>}
        </>
      }
    >
      <p className="sub">Değerler kişi başı ve yaklaşıktır.</p>
      <div className="days">
        {menu.days.map((ids, d) => {
          const total = ids.map((id) => nutritionPerPerson(engine, mealOf(id)));
          const name = menu.iftar ? `${d + 1}. akşam` : DAYS[d];
          return (
            <div className="day" key={d}>
              <div>
                <small>{name}</small>
                {ids.map((id) => <Link className="dl" key={id} href={`/yemek/${recipes[id].slug}`}>{recipes[id].name}</Link>)}
                <small>~{total.reduce((t, n) => t + n.kcal, 0)} kcal, {total.reduce((t, n) => t + n.protein, 0)} g protein</small>
                <DishWarnings ids={ids} />
              </div>
              {menu.iftar && (
                <button
                  type="button"
                  className="o"
                  aria-label={`${name} yemeklerini sepete ekle`}
                  onClick={() => {
                    update((s) => ({ meals: [...s.meals, ...ids.map((id) => mealOf(id, servings))] }));
                    notify(`${name} sepete eklendi`);
                  }}
                >
                  Sepete ekle
                </button>
              )}
            </div>
          );
        })}
      </div>
      <AllergenNotice />
      <section>
        <h2>Alışveriş listesi</h2>
        <p className="sub">{menu.days.length} akşam için, {servings} kişilik.</p>
        <ul className="li">
          {totalAmounts(engine, meals).map(([p, amount]) => (
            <li key={p}><div className="nm">{catalog.products[p].name}</div><span className="num">{formatAmount(catalog, p, amount)}</span></li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
