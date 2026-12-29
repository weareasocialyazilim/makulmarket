import Link from 'next/link';
import { engine, type Recipe } from '@/lib/makul';
import { nutritionPerPerson } from '@/lib/makul/nutrition';
import { mealOf } from '@/lib/makul/pages';
import { DishWarnings } from './DishActions';

/** Yemek sayfalarına bağlantılar, kişi başı yaklaşık değerleriyle */
export function RecipeRows({ list }: { list: Recipe[] }) {
  return (
    <ul className="li">
      {list.map((r) => {
        const n = nutritionPerPerson(engine, mealOf(r.id));
        return (
          <li key={r.id}>
            <div className="nm">
              <Link href={`/yemek/${r.slug}`}>{r.name}</Link>
              <small>{n.protein} g protein, kişi başı yaklaşık</small>
              <DishWarnings ids={[r.id]} />
            </div>
            <span className="pr kcal">{n.kcal}<small>kcal</small></span>
          </li>
        );
      })}
    </ul>
  );
}
