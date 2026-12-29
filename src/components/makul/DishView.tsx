'use client';

import Link from 'next/link';
import { useState } from 'react';
import { catalog, clampServings, engine, formatAmount, recipes, swapTable, tlRound, type Meal } from '@/lib/makul';
import { mealWarnings, productWarnings } from '@/lib/makul/allergens';
import { cleanDishName } from '@/lib/makul/dish-draft';
import { nutritionPerPerson } from '@/lib/makul/nutrition';
import { AllergenNotice, WarningText } from './Allergens';
import { AskForm } from './AskForm';
import { DishList, type DishSort } from './DishList';
import { useMakul } from './MakulProvider';
import { NutritionLine } from './NutritionLine';
import { OwnDishEditor } from './OwnDishEditor';
import { Stepper } from './Stepper';

const lower = (product: string) => catalog.products[product].name.toLocaleLowerCase('tr');

const asDishName = (x: string) => {
  const name = cleanDishName(x);
  return name && name[0].toLocaleUpperCase('tr') + name.slice(1);
};

export function DishView({ aiEnabled }: { aiEnabled: boolean }) {
  const { state, update, ready } = useMakul();
  const [sort, setSort] = useState<DishSort>('cost');
  const found = engine.parseDishes(state.query).recipes.length > 0;
  const unknown = engine.unknownDishes(state.query);
  const missing = (unknown.length || found ? unknown : [state.query].filter(Boolean)).map((x) => `“${x}”`).join(', ');
  const own = unknown.map(asDishName).filter((x): x is string => x !== null);
  const pick = (recipe: string) => {
    update((s) => ({ query: '', draft: [{ recipe, servings: s.servings, swaps: [] }] }));
    window.scrollTo(0, 0);
  };
  return (
      <div className="w page">
        <div className="hero">
          <h1>Ne yemek istiyorsun?</h1>
          <AskForm />
        </div>
        <div className="gap" />
        {ready && missing && (
          <div className="say" role="alert">
            <b>{missing} listemizde henüz yok.</b>
            <p>
              Şu an {Object.keys(recipes).length} yemek tanıyoruz. {own.length ? 'Malzemelerini belirleyip yine de sepete ekleyebilir ya da a' : 'A'}şağıdan
              birini seçebilirsin.
            </p>
          </div>
        )}
        {ready && own.map((name) => <OwnDishEditor key={name} name={name} aiEnabled={aiEnabled} />)}
        {ready && state.draft.map((meal, i) => <Dish key={`${meal.recipe}-${i}`} meal={meal} index={i} />)}
        {ready && state.draft.length > 0 && <AllergenNotice />}
        <h2 className="gap">Ev yemekleri, kişi başı</h2>
        <div className="cats" role="group" aria-label="Sıralama">
          <button type="button" aria-pressed={sort === 'cost'} onClick={() => setSort('cost')}>En uygun fiyat</button>
          <button type="button" aria-pressed={sort === 'protein'} onClick={() => setSort('protein')}>Paraya göre en çok protein</button>
        </div>
        {!state.allergens.length && (
          <p className="sub">Alerjin mi var? <Link href="/profil#alerjen">Alerjenlerini seç</Link>, uyarı gösterelim.</p>
        )}
        <DishList group="home" sort={sort} onPick={pick} />
        <h2 className="gap">Dünya mutfağından</h2>
        <DishList group="world" sort={sort} onPick={pick} />
      </div>
  );
}

function Dish({ meal, index }: { meal: Meal; index: number }) {
  const { state, update, notify } = useMakul();
  const recipe = recipes[meal.recipe];
  const change = (next: Partial<Meal>) =>
    update((s) => ({ draft: s.draft.map((m, i) => (i === index ? { ...m, ...next } : m)) }));
  const remove = () => update((s) => ({ draft: s.draft.filter((_, i) => i !== index) }));
  const toggleSwap = (p: string) =>
    change({ swaps: meal.swaps.includes(p) ? meal.swaps.filter((x) => x !== p) : [...meal.swaps, p] });

  return (
    <section className="dish">
      <div className="row">
        <div className="g">
          <h2>{recipe.name}</h2>
          <p className="sub">Kişi başı yaklaşık <b className="num">{tlRound(engine.costPerPerson(meal))}</b>{!engine.isPriced(meal) && ', fiyatı bilinmeyen malzemeler hariç'}</p>
          <WarningText warnings={mealWarnings(engine, meal, state.allergens)} />
        </div>
        <Stepper
          label="Kişi sayısını"
          value={`${meal.servings} kişi`}
          onChange={(d) => {
            const servings = clampServings(meal.servings + d);
            update((s) => ({ servings, draft: s.draft.map((m, i) => (i === index ? { ...m, servings } : m)) }));
          }}
        />
      </div>
      <NutritionLine value={nutritionPerPerson(engine, meal)} />
      <p className="sub">Evde olanları işaretle, sepete girmesin.</p>
      <ul className="li">
        {engine.ingredientsOf(meal).map((i) => {
          const original = i.insteadOf ?? i.product;
          const home = state.atHome.includes(i.product);
          return (
            <li key={original} className={home ? 'off' : ''}>
              <div className="nm">
                {catalog.products[i.product].name}
                <small>{formatAmount(catalog, i.product, i.amount)}{i.insteadOf && `, ${lower(i.insteadOf)} yerine`}</small>
                <WarningText warnings={productWarnings(i.product, state.allergens)} />
              </div>
              <SwapButton meal={meal} product={original} onToggle={() => toggleSwap(original)} />
              <label className="chk">
                <input
                  type="checkbox"
                  checked={home}
                  aria-label={`${catalog.products[i.product].name} evde var`}
                  onChange={() =>
                    update((s) => ({
                      atHome: home ? s.atHome.filter((p) => p !== i.product) : [...s.atHome, i.product],
                      plan: { ...s.plan, log: null },
                    }))
                  }
                />
                Evde var
              </label>
            </li>
          );
        })}
      </ul>
      <details>
        <summary>Yapılışı</summary>
        <ol className="steps">{recipe.steps.map((x) => <li key={x}>{x}</li>)}</ol>
      </details>
      <div className="row acts">
        <button
          type="button"
          className="b"
          onClick={() => {
            update((s) => ({ meals: [...s.meals, meal], draft: s.draft.filter((_, i) => i !== index) }));
            notify(`${recipe.name} sepete eklendi`);
          }}
        >
          Sepete ekle
        </button>
        <button type="button" className="t" onClick={remove}>Vazgeç</button>
      </div>
    </section>
  );
}

function SwapButton({ meal, product, onToggle }: { meal: Meal; product: string; onToggle: () => void }) {
  const { state } = useMakul();
  const swap = swapTable[product];
  if (!swap) return null;
  if (meal.swaps.includes(product)) {
    return <button type="button" className="t" onClick={onToggle}>{catalog.products[product].name} kullan</button>;
  }
  if (state.atHome.includes(product)) return null;
  const certain = (p: string) => productWarnings(p, state.allergens).some((w) => w.level === 'contains');
  // Yerine önerilen malzeme de seçili bir alerjenle eşleşiyorsa hiç önerme
  if (productWarnings(swap.to, state.allergens).length) return null;
  const name = catalog.products[swap.to].name;
  if (swap.reason === 'allergy') {
    return certain(product) ? <button type="button" className="t" onClick={onToggle}>Yerine {lower(swap.to)} kullan</button> : null;
  }
  const saved =
    (engine.costPerPerson(meal) - engine.costPerPerson({ ...meal, swaps: [...meal.swaps, product] })) * meal.servings;
  if (saved <= 1) return null;
  return <button type="button" className="t" onClick={onToggle}>{name} kullan, {tlRound(saved)} azalsın</button>;
}
