'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DAYS, catalog, clampServings, engine, formatCount, recipes, swapTable, tlRound, type Meal, type Plan } from '@/lib/makul';
import { isKnownToContain, mealWarnings } from '@/lib/makul/allergens';
import { nutritionPerPerson } from '@/lib/makul/nutrition';
import { AllergenNotice, WarningText } from './Allergens';
import { DishList } from './DishList';
import { Leftovers } from './Leftovers';
import { useMakul } from './MakulProvider';
import { Stepper } from './Stepper';

const lower = (p: string) => catalog.products[p].name.toLocaleLowerCase('tr');

export function PlanView() {
  const { state, update, notify, ready } = useMakul();
  const { plan, atHome, delivery } = state;
  const [picking, setPicking] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const o = { delivery };
  const allow = (m: Meal) => !isKnownToContain(engine, m, state.allergens);
  const setPlan = (change: Partial<Plan>) => update((s) => ({ plan: { ...s.plan, log: null, ...change } }));
  const meals = engine.planMeals(plan);
  const { cart, best } = useMemo(() => {
    const cart = engine.buildCart(engine.planMeals(plan), {}, atHome);
    return { cart, best: cart.length ? engine.quote(cart, { delivery })[0] : null };
  }, [plan, atHome, delivery]);
  const total = best?.comparable ?? 0;
  const over = total > plan.budget;
  const average = (f: (m: Meal) => number) => meals.reduce((t, m) => t + f(m), 0) / Math.max(1, meals.length);

  useEffect(() => {
    if (picking != null) dialog.current?.showModal();
    else dialog.current?.close();
  }, [picking]);

  if (!ready) return <div className="w page wait" aria-busy="true"><h1>Haftalık plan</h1></div>;

  return (
    <div className="w page">
      <div className="top">
        <div>
          <h1>Haftalık plan</h1>
          <p>Yemekleri değiştir ya da boş günleri bize bırak. Ortak malzemeler tek listede toplanır.</p>
        </div>
        <div className="row">
          <BudgetInput value={plan.budget} onChange={(budget) => setPlan({ budget })} />
          <div className="f">
            Kaç kişi
            <Stepper label="Kişi sayısını" value={`${plan.servings} kişi`} onChange={(d) => setPlan({ servings: clampServings(plan.servings + d) })} />
          </div>
        </div>
      </div>

      <section className={`sum ${over ? 'over' : ''}`} aria-live="polite">
        <p>En uygun market toplamı{delivery && ', teslimat ve ek ücretler dahil'}</p>
        <div className="big">{tlRound(total)}</div>
        <div className="bar"><i style={{ width: `${Math.min(100, (total / plan.budget) * 100)}%` }} /></div>
        <p>
          {!meals.length
            ? 'Plan boş. Bir güne yemek ekle.'
            : over
              ? `Bütçeni ${tlRound(total - plan.budget)} aşıyor.`
              : `Bütçenden ${tlRound(plan.budget - total)} kalıyor.`}
          {meals.length > 0 &&
            `${meals.every(engine.isPriced) ? ` Kişi başı öğün ortalama ${tlRound(average(engine.costPerPerson))} ve` : ' Bazı malzemelerin fiyatını bilmediğimiz için toplam eksik. Kişi başı öğün'} yaklaşık ${Math.round(average((m) => nutritionPerPerson(engine, m).kcal) / 10) * 10} kcal.`}
          {best?.status === 'below-min' && ' Bu plan tek başına hiçbir marketin minimum sepetine ulaşmıyor.'}
        </p>
        {plan.log && (
          <>
            <ul className="chg">
              {plan.log.changes.length ? (
                plan.log.changes.map((c) => (
                  <li key={c.text}><span>{c.text}</span><b className="num">−{tlRound(c.saved)}</b></li>
                ))
              ) : (
                <li>Daha ucuz bir seçenek bulunamadı.</li>
              )}
            </ul>
            {plan.log.short > 0.5 && (
              <p>Tanıdığımız yemeklerle bütçeye ulaşılamadı, {tlRound(plan.log.short)} fazla kaldı. Bütçeyi artır ya da bir günü boşalt.</p>
            )}
          </>
        )}
        <div className="row">
          {over && !plan.log && (
            <button type="button" className="b" onClick={() => update((s) => ({ plan: engine.fitBudget(s.plan, s.atHome, o, allow) }))}>
              Bütçeme sığdır
            </button>
          )}
          {meals.length > 0 && (!over || plan.log) && !plan.inCart && <PinButton label="Haftayı sepete ekle" className="b" />}
          {meals.length > 0 && (!over || plan.log) && plan.inCart && <Link className="b" href="/karsilastir">Marketleri karşılaştır</Link>}
          {meals.length > 0 && over && !plan.log && !plan.inCart && <PinButton label="Böyle sepete ekle" className="t" />}
          {plan.log && (
            <button type="button" className="t" onClick={() => plan.log && setPlan({ days: plan.log.days, swaps: plan.log.swaps })}>
              Değişiklikleri geri al
            </button>
          )}
          {plan.inCart && (
            <button
              type="button"
              className="t"
              onClick={() => {
                update((s) => ({ plan: { ...s.plan, inCart: false } }));
                notify('Plan sepetten çıkarıldı');
              }}
            >
              Planı sepetten çıkar
            </button>
          )}
        </div>
      </section>

      <div className="days">
        {DAYS.map((day, d) => {
          const id = plan.days[d];
          const meal = id ? { recipe: id, servings: plan.servings, swaps: plan.swaps } : null;
          return (
            <div className="day" key={day}>
              <b>{day}</b>
              <div>
                {meal ? (
                  <>
                    {recipes[meal.recipe].name}
                    <small>
                      {engine.isPriced(meal) ? `Kişi başı ${tlRound(engine.costPerPerson(meal))}` : 'Fiyatı eksik'}, ~{nutritionPerPerson(engine, meal).kcal} kcal
                      {plan.swaps
                        .filter((p) => recipes[meal.recipe].ingredients[p])
                        .map((p) => `, ${lower(p)} yerine ${lower(swapTable[p].to)}`)}
                    </small>
                    <WarningText warnings={mealWarnings(engine, meal, state.allergens)} />
                  </>
                ) : (
                  <span className="sub">Boş</span>
                )}
              </div>
              <div className="row">
                <button type="button" className="t" onClick={() => setPicking(d)} aria-label={`${day} yemeğini ${id ? 'değiştir' : 'seç'}`}>
                  {id ? 'Değiştir' : 'Yemek seç'}
                </button>
                {id && (
                  <button type="button" className="t" aria-label={`${day} gününü boşalt`} onClick={() => setPlan({ days: plan.days.map((x, i) => (i === d ? null : x)) })}>
                    Boşalt
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="row acts">
        <button
          type="button"
          className="o"
          disabled={plan.days.every(Boolean)}
          onClick={() => {
            const next = engine.fillEmptyDays(plan, atHome, o, allow);
            update({ plan: next });
            if (next.days.some((x) => !x)) notify('Sana uygun başka yemek kalmadı.');
          }}
        >
          Boş günlere uygun yemek öner
        </button>
        <button type="button" className="t" disabled={!meals.length} onClick={() => setPlan({ days: plan.days.map(() => null), swaps: [], inCart: false })}>
          Tüm haftayı boşalt
        </button>
      </div>
      <AllergenNotice />
      {plan.days.some((x) => !x) && (
        <Leftovers
          meals={meals}
          cart={cart}
          extra={{}}
          servings={plan.servings}
          swaps={plan.swaps}
          onAdd={({ recipe }) => {
            const empty = plan.days.indexOf(null);
            setPlan({ days: plan.days.map((x, i) => (i === empty ? recipe : x)) });
          }}
        />
      )}
      <details>
        <summary>Haftanın alışveriş listesi ({cart.length} ürün)</summary>
        <ul className="li">
          {cart.map((x) => (
            <li key={x.product}>
              <div className="nm">{catalog.products[x.product].name}<small>{x.for.join(', ')}</small></div>
              <span className="num">{formatCount(catalog, x.product, x.count)}</span>
            </li>
          ))}
        </ul>
      </details>

      <dialog ref={dialog} {...{ closedby: 'any' }} onClose={() => setPicking(null)} aria-labelledby="gun">
        {picking != null && (
          <>
            <div className="row bartop">
              <h2 className="g" id="gun">{DAYS[picking]} için yemek seç</h2>
              <button type="button" className="o" onClick={() => setPicking(null)}>Kapat</button>
            </div>
            <p className="sub">Tutarlar kişi başıdır.</p>
            {(['home', 'world'] as const).map((group) => (
              <div key={group}>
                <h3 className="gap">{group === 'home' ? 'Ev yemekleri' : 'Dünya mutfağından'}</h3>
                <DishList
                  group={group}
                  mainOnly
                  onPick={(id) => {
                    setPlan({ days: plan.days.map((x, i) => (i === picking ? id : x)) });
                    setPicking(null);
                  }}
                />
              </div>
            ))}
          </>
        )}
      </dialog>
    </div>
  );
}

function PinButton({ label, className }: { label: string; className: string }) {
  const { update, notify } = useMakul();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        update((s) => ({ plan: { ...s.plan, inCart: true } }));
        notify('Haftalık plan sepete eklendi');
      }}
    >
      {label}
    </button>
  );
}

function BudgetInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const commit = () => {
    const n = Number(text.replace(/\D/g, '').slice(0, 7));
    if (n > 0 && n !== value) onChange(n);
    setText(String(n > 0 ? n : value));
  };
  return (
    <label className="f">
      Haftalık bütçe (TL)
      <input
        inputMode="numeric"
        autoComplete="off"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
      />
    </label>
  );
}
