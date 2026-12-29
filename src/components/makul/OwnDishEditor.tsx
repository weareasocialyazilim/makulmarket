'use client';

import { useState } from 'react';
import { catalog, engine, formatAmount, tlRound, type Meal, type OwnDish } from '@/lib/makul';
import { mealWarnings, productWarnings } from '@/lib/makul/allergens';
import { edible, restoreOwnDish } from '@/lib/makul/dish-draft';
import { AllergenNotice, WarningText } from './Allergens';
import { useMakul } from './MakulProvider';
import { Stepper } from './Stepper';

const PRODUCTS = [...edible(catalog)].sort((a, b) => a.name.localeCompare(b.name, 'tr'));
const weighed = (product: string) => ['kg', 'L'].includes(catalog.products[product].unit);
const stepOf = (product: string, amount: number) => (!weighed(product) ? 1 : amount < 0.05 ? 0.01 : amount < 0.5 ? 0.05 : 0.1);

const ERRORS: Record<string, string> = {
  'not-a-dish': 'Bunu bir yemek olarak tanıyamadık. Malzemelerini kendin seçebilirsin.',
  limit: 'Bugünlük taslak hakkı doldu. Malzemelerini kendin seçebilirsin.',
};

/** Listemizde olmayan yemek: malzemeyi kullanıcı seçer ya da yapay zekâ taslağını düzeltip onaylar */
export function OwnDishEditor({ name, aiEnabled }: { name: string; aiEnabled: boolean }) {
  const { state, update, notify } = useMakul();
  const [dish, setDish] = useState<OwnDish | null>(null);
  const [fromAi, setFromAi] = useState(false);
  const [busy, setBusy] = useState(false);

  const askAi = async () => {
    setBusy(true);
    let error = '';
    try {
      const r = await fetch('/api/dish-draft', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
      const body = await r.json();
      const draft = r.ok ? restoreOwnDish(body.draft, catalog) : null;
      setDish(draft ?? { name, ingredients: {}, missing: [] });
      setFromAi(Boolean(draft));
      if (!draft) error = ERRORS[body.error] ?? 'Taslak hazırlanamadı. Malzemelerini kendin seçebilirsin.';
    } catch {
      error = 'Bağlantı kurulamadı. Tekrar dene ya da malzemelerini kendin seç.';
    }
    setBusy(false);
    if (error) notify(error);
  };

  if (!dish) {
    return (
      <div className="row">
        {aiEnabled && (
          <button type="button" className="b" disabled={busy} onClick={askAi}>
            {busy ? 'Hazırlanıyor' : `${name} için taslak çıkar`}
          </button>
        )}
        <button type="button" className={aiEnabled ? 'o' : 'b'} onClick={() => setDish({ name, ingredients: {}, missing: [] })}>
          {aiEnabled ? 'Malzemeyi kendim seçeyim' : `${name} malzemelerini seç`}
        </button>
        {aiEnabled && <small>Yalnızca yemeğin adı yapay zekâ hizmetine gönderilir.</small>}
      </div>
    );
  }

  const meal: Meal = { recipe: '', own: dish, servings: state.servings, swaps: [] };
  const rows = Object.entries(dish.ingredients);
  const setAmount = (product: string, amount: number) => {
    const { [product]: _old, ...rest } = dish.ingredients;
    setDish({ ...dish, ingredients: amount > 1e-6 ? { ...dish.ingredients, [product]: Math.round(amount * 1000) / 1000 } : rest });
  };

  return (
    <section className="dish">
      <h2>{dish.name}</h2>
      <p className="sub">
        {fromAi && 'Bu listeyi yapay zekâ hazırladı, yanlış ya da eksik olabilir. Gözden geçirip onayla. '}
        Miktarlar 4 kişiliktir, sepete {state.servings} kişiye göre eklenir.
        {rows.length > 0 && ` Kişi başı yaklaşık ${tlRound(engine.costPerPerson(meal))}${dish.missing.length ? ', listemizde olmayanlar hariç' : ''}.`}
      </p>
      {rows.length > 0 && (
        <ul className="li">
          {rows.map(([product, amount]) => (
            <li key={product}>
              <div className="nm">
                {catalog.products[product].name}
                <WarningText warnings={productWarnings(product, state.allergens)} />
              </div>
              <Stepper
                label={catalog.products[product].name}
                value={formatAmount(catalog, product, amount)}
                onChange={(d) => setAmount(product, amount + d * stepOf(product, d < 0 ? amount - 1e-6 : amount))}
              />
            </li>
          ))}
        </ul>
      )}
      {dish.missing.length > 0 && (
        <p className="sub acts"><b>Listemizde olmayanlar:</b> {dish.missing.join(', ')}. Bunları ayrıca alman gerekir.</p>
      )}
      <label className="f acts">
        Malzeme ekle
        <select
          value=""
          onChange={(e) => {
            const p = e.target.value;
            if (p) setAmount(p, catalog.products[p].unit === 'kg' ? 0.25 : catalog.products[p].unit === 'L' ? 0.05 : 1);
          }}
        >
          <option value="">Ürün seç</option>
          {PRODUCTS.filter((p) => !(p.id in dish.ingredients)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>
      <WarningText warnings={mealWarnings(engine, meal, state.allergens)} unverified />
      <AllergenNotice />
      <div className="row acts">
        <button
          type="button"
          className="b"
          disabled={!rows.length}
          onClick={() => {
            update((s) => ({ meals: [...s.meals, meal] }));
            notify(`${dish.name} sepete eklendi`);
            setDish(null);
          }}
        >
          Onayla ve sepete ekle
        </button>
        <button type="button" className="t" onClick={() => setDish(null)}>Vazgeç</button>
      </div>
    </section>
  );
}
