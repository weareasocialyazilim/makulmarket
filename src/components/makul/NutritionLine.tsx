import type { Nutrition } from '@/lib/makul/nutrition';

export function NutritionLine({ value }: { value: Nutrition }) {
  return (
    <dl className="nut" aria-label="Kişi başı tahmini besin değeri">
      <div><dt>Kalori</dt><dd>~{value.kcal} kcal</dd></div>
      <div><dt>Protein</dt><dd>{value.protein} g</dd></div>
      <div><dt>Karbonhidrat</dt><dd>{value.carbs} g</dd></div>
      <div><dt>Yağ</dt><dd>{value.fat} g</dd></div>
    </dl>
  );
}
