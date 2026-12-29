import { useMemo } from 'react';
import { engine, recipes, tlRound, type Meal } from '@/lib/makul';
import { mealWarnings } from '@/lib/makul/allergens';
import { nutritionPerPerson } from '@/lib/makul/nutrition';
import { WarningText } from './Allergens';
import { useMakul } from './MakulProvider';

export type DishSort = 'cost' | 'protein';
/** Maliyet seçili bölgenin fiyatlarıyla hesaplanır */
const dishes = () =>
  Object.values(recipes).map((r) => {
    const meal: Meal = { recipe: r.id, servings: 4, swaps: [] };
    return { recipe: r, meal, cost: engine.costPerPerson(meal), priced: engine.isPriced(meal), ...nutritionPerPerson(engine, meal) };
  });
type Dish = ReturnType<typeof dishes>[number];
const proteinPer100 = (d: Dish) => (d.protein / d.cost) * 100;
const ORDER: Record<DishSort, (a: Dish, b: Dish) => number> = {
  cost: (a, b) => a.cost - b.cost,
  protein: (a, b) => proteinPer100(b) - proteinPer100(a),
};

export function DishList({ onPick, mainOnly, group, limit, sort = 'cost' }: { limit?: number; onPick: (id: string) => void; mainOnly?: boolean; group: 'home' | 'world'; sort?: DishSort }) {
  const { state } = useMakul();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const all = useMemo(() => dishes().sort((a, b) => Number(b.priced) - Number(a.priced) || ORDER[sort](a, b)), [sort, state.area]);
  return (
    <div className={`picks ${limit ? 'few' : ''}`}>
      {all.filter((d) => d.recipe.suggest === (group === 'home') && (!mainOnly || d.recipe.main)).slice(0, limit).map((d) => (
        <button type="button" className="pick" key={d.recipe.id} onClick={() => onPick(d.recipe.id)}>
          <span>
            <b>{d.recipe.name}</b>
            <small>
              {limit ? `Kişi başı, yaklaşık ${d.kcal} kcal` : `~${d.kcal} kcal, ${d.protein} g protein`}
              {sort === 'protein' && d.priced && <><br />100 TL’ye {Math.round(proteinPer100(d))} g protein</>}
            </small>
            <WarningText warnings={mealWarnings(engine, d.meal, state.allergens)} />
          </span>
          <span className={`pr ${d.priced ? 'hot' : 'none'}`}>{d.priced ? tlRound(d.cost) : 'Fiyatı eksik'}</span>
        </button>
      ))}
    </div>
  );
}
