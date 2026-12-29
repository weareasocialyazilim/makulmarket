import { engine, recipes, tlRound, type Meal } from '@/lib/makul';
import { mealWarnings } from '@/lib/makul/allergens';
import { nutritionPerPerson } from '@/lib/makul/nutrition';
import { WarningText } from './Allergens';
import { useMakul } from './MakulProvider';

const DISHES = Object.values(recipes)
  .map((r) => {
    const meal: Meal = { recipe: r.id, servings: 4, swaps: [] };
    return { recipe: r, meal, cost: engine.costPerPerson(meal), priced: engine.isPriced(meal), ...nutritionPerPerson(engine, meal) };
  })
  .sort((a, b) => Number(b.priced) - Number(a.priced) || a.cost - b.cost);

export type DishSort = 'cost' | 'protein';
const proteinPer100 = (d: (typeof DISHES)[number]) => (d.protein / d.cost) * 100;
const BY_PROTEIN = [...DISHES].sort((a, b) => Number(b.priced) - Number(a.priced) || proteinPer100(b) - proteinPer100(a));

export function DishList({ onPick, mainOnly, group, limit, sort = 'cost' }: { limit?: number; onPick: (id: string) => void; mainOnly?: boolean; group: 'home' | 'world'; sort?: DishSort }) {
  const { state } = useMakul();
  return (
    <div className={`picks ${limit ? 'few' : ''}`}>
      {(sort === 'protein' ? BY_PROTEIN : DISHES).filter((d) => d.recipe.suggest === (group === 'home') && (!mainOnly || d.recipe.main)).slice(0, limit).map((d) => (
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
