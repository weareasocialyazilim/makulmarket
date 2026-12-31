'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DAYS, catalog, clampServings, engine, formatCount, inIzmir, izmirData, recipes, swapTable, tlRound, type Meal, type Plan } from '@/lib/makul';
import { isKnownToContain, mealWarnings } from '@/lib/makul/allergens';
import { menuForBudget, type BudgetMenu } from '@/lib/makul/budget-menu';
import { nutritionPerPerson } from '@/lib/makul/nutrition';
import { AllergenNotice, WarningText } from './Allergens';
import { DishList, DishPrice } from './DishList';
import { Leftovers } from './Leftovers';
import { PlusIcon, SwapIcon } from './icons';
import { HalSection, MissingNames, MissingNote, missingInCart } from './Izmir';
import { useMakul } from './MakulProvider';
import { MenuCards } from './MenuCards';
import { Money } from './Money';
import { WaitingPage } from './Waiting';
import { AreaPicker } from './PriceInfo';
import { Page } from './Page';
import { Stepper } from './Stepper';

const lower = (p: string) => catalog.products[p].name.toLocaleLowerCase('tr');

const READY_MENUS = <MenuCards />;

export function PlanView() {
  const { state, update, undoable, notify, ready } = useMakul();
  const { plan, atHome, delivery } = state;
  const [picking, setPicking] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  /** Son çıkarılan menü ve hangi plan için olduğu. Plan değişince açıklaması da gider */
  const [made, setMade] = useState<(BudgetMenu & { key: string }) | null>(null);
  const shown = useRef<Record<string, number>>({});

  const o = { delivery };
  const allow = (m: Meal) => !isKnownToContain(engine, m, state.allergens);
  const setPlan = (change: Partial<Plan>) => update((s) => ({ plan: { ...s.plan, log: null, ...change } }));
  const meals = engine.planMeals(plan);
  const { cart, best, whole } = useMemo(() => {
    const cart = engine.buildCart(engine.planMeals(plan), {}, atHome);
    const quotes = cart.length ? engine.quote(cart, { delivery }) : [];
    return { cart, best: quotes[0] ?? null, whole: engine.bestTotal(cart, { delivery }, quotes) };
  }, [plan, atHome, delivery, state.area, ready]);
  const izmir = inIzmir();
  const total = izmir ? best?.total ?? 0 : whole?.total ?? best?.comparable ?? 0;
  const lacks = izmir ? missingInCart(cart) : {};
  /** Eksik tutarla bütçeden ne kaldığı söylenemez */
  const partial = Object.keys(lacks).length > 0;
  const over = total > plan.budget;
  const result = made?.key === planKey(plan) ? made : null;

  /** Bütçeden haftayı kurar. `keep`: seçilmiş günler yerinde kalır, yalnızca boşlar dolar */
  const makeMenu = (keep?: Plan['days']) => {
    if (!result) shown.current = {};
    const menu = menuForBudget(engine, izmir ? izmirData()?.hal.prices ?? {} : {}, { servings: plan.servings, budget: plan.budget, atHome, delivery, allow, keep, shown: shown.current });
    const added = menu.days.filter((id, d) => id && id !== keep?.[d]) as string[];
    const next = added.length ? { ...plan, days: menu.days, swaps: keep ? plan.swaps : [], log: null } : plan;
    for (const id of added) shown.current[id] = (shown.current[id] ?? 0) + 1;
    setMade({ ...menu, key: planKey(next) });
    if (added.length) undoable({ plan: next }, keep ? 'Boş günler dolduruldu' : menu.filled === 7 ? 'Haftalık menün hazır' : `${menu.filled} günlük menün hazır`);
    else if (keep) notify('Bütçene ve seçimlerine uyan başka yemek yok.');
  };
  const average = (f: (m: Meal) => number) => meals.reduce((t, m) => t + f(m), 0) / Math.max(1, meals.length);

  useEffect(() => {
    if (picking != null) dialog.current?.showModal();
    else dialog.current?.close();
  }, [picking]);

  if (!ready) return <WaitingPage title="Haftalık plan" plan>{READY_MENUS}</WaitingPage>;

  return (
    <Page
      zoneClass={`plan ${over ? 'over' : ''}`}
      zone={
        <>
        <div className="plantop">
          <h1>Haftalık plan</h1>
          <Stepper label="Kişi sayısını" value={`${plan.servings} kişi`} onChange={(d) => setPlan({ servings: clampServings(plan.servings + d) })} />
        </div>
        <div className="menuask">
          <p>Kaç kişisiniz, haftalık bütçen ne kadar? Yedi akşamlık menünü çıkaralım.</p>
          <div className="row">
            <BudgetInput value={plan.budget} onChange={(budget) => setPlan({ budget })} />
            <button type="button" className="b" onClick={() => makeMenu()}>{result && result.filled > 0 ? 'Başka menü çıkar' : 'Bütçeme göre menü çıkar'}</button>
          </div>
          {result && <MenuResult menu={result} plan={plan} lists={izmir} delivery={delivery} />}
        </div>
        <div className="big" aria-live="polite"><span className="roll" key={Math.round(total)}><Money round value={total} /></span></div>
        <p>{`${meals.length === 7 ? 'Yedi' : meals.length} akşam yemeğinin ${izmir ? 'İZMAR' : catalog.isSample ? 'örnek fiyatlarla' : 'market'} tutarı${delivery ? ', teslimat dahil' : ''}`}</p>
        <div className="bar"><i style={{ width: `${Math.min(100, (total / plan.budget) * 100)}%` }} /></div>
        <div className="row">
          <b>{over ? `Bütçeni ${tlRound(total - plan.budget)} aşıyor` : `${tlRound(plan.budget - total)} kalıyor${partial ? ', listede olmayanlar hariç' : ''}`}</b>
        </div>
        {izmir && <MissingNote needs={lacks} some={total > 0} left={plan.budget - total} />}
        </>
      }
      side={
        <>
        <p>
          {!meals.length && 'Plan boş. Bir güne yemek ekle.'}
          {meals.length > 0 &&
            `${meals.every(engine.isPriced) ? `Kişi başı öğün ortalama ${tlRound(average(engine.costPerPerson))} ve` : izmir ? 'Kişi başı öğün' : 'Bazı malzemelerin fiyatını bilmediğimiz için toplam eksik. Kişi başı öğün'} yaklaşık ${Math.round(average((m) => nutritionPerPerson(engine, m).kcal) / 10) * 10} kcal.${delivery ? ' Teslimat ve ek ücretler dahil.' : ''}`}
          {whole?.split && ` Hepsi tek markette yok: ${whole.split.orders.map((x) => catalog.markets[x.market].name).join(' ve ')} birlikte tamamlıyor.`}
          {!izmir && !whole && best?.status === 'below-min' && ' Bu plan tek başına hiçbir marketin minimum sepetine ulaşmıyor.'}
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
          {over && !partial && !plan.log && (
            <button type="button" className="b" onClick={() => update((s) => ({ plan: engine.fitBudget(s.plan, s.atHome, o, allow) }))}>
              Bu planı bütçeme sığdır
            </button>
          )}
          {meals.length > 0 && (!over || partial || plan.log) && !plan.inCart && <PinButton label="Haftayı sepete ekle" className="b" />}
          {meals.length > 0 && (!over || partial || plan.log) && plan.inCart && (izmir ? <Link className="b" href="/sepet">Sepete git</Link> : <Link className="b" href="/karsilastir">Marketleri karşılaştır</Link>)}
          {meals.length > 0 && over && !partial && !plan.log && !plan.inCart && <PinButton label="Böyle sepete ekle" className="t" />}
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
                undoable((s) => ({ plan: { ...s.plan, inCart: false } }), 'Plan sepetten çıkarıldı');
              }}
            >
              Planı sepetten çıkar
            </button>
          )}
        </div>
        </>
      }
    >
      <p className="sub">Günlük tutarlar kişi başıdır.</p>
      <div className="days">
        {DAYS.map((day, d) => {
          const id = plan.days[d];
          const meal = id ? { recipe: id, servings: plan.servings, swaps: plan.swaps } : null;
          return (
            <div className="day" key={day}>
              <div>
                <small>{day}</small>
                {meal ? recipes[meal.recipe].name : <span className="none">Boş</span>}
                {meal && (
                  <>
                    <small>
                      ~{nutritionPerPerson(engine, meal).kcal} kcal
                      {plan.swaps
                        .filter((p) => recipes[meal.recipe].ingredients[p])
                        .map((p) => `, ${lower(p)} yerine ${lower(swapTable[p].to)}`)}
                    </small>
                    <MissingNames meal={meal} />
                    <WarningText warnings={mealWarnings(engine, meal, state.allergens)} />
                  </>
                )}
              </div>
              {meal && (
                <DishPrice meal={meal} plain />
              )}
              <button type="button" className="ib" onClick={() => setPicking(d)} aria-label={`${day} yemeğini ${id ? 'değiştir' : 'seç'}`}>
                {id ? <SwapIcon /> : <PlusIcon />}
              </button>
            </div>
          );
        })}
      </div>
      <div className="row acts">
        {plan.days.some((x) => !x) && <button
          type="button"
          className="o"
          onClick={() => {
            if (izmir) return makeMenu(plan.days);
            const next = engine.fillEmptyDays(plan, atHome, o, allow);
            update({ plan: next });
            if (next.days.some((x) => !x)) notify('Sana uygun başka yemek kalmadı.');
          }}
        >
          Boş günlere uygun yemek öner
        </button>}
        <button type="button" className="t" disabled={!meals.length} onClick={() => undoable((s) => ({ plan: { ...s.plan, log: null, days: s.plan.days.map(() => null), swaps: [], inCart: false } }), 'Hafta boşaltıldı')}>
          Tüm haftayı boşalt
        </button>
      </div>
      <HalSection needs={lacks} />
      <AreaPicker />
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

      {READY_MENUS}

      <dialog ref={dialog} {...{ closedby: 'any' }} onClose={() => setPicking(null)} aria-labelledby="gun">
        {picking != null && (
          <>
            <div className="row bartop">
              <h2 className="g" id="gun">{DAYS[picking]} için yemek seç</h2>
              <button type="button" className="o" onClick={() => setPicking(null)}>Kapat</button>
            </div>
            <div className="row">
              <p className="sub g">Tutarlar kişi başıdır.</p>
              {plan.days[picking] && (
                <button
                  type="button"
                  className="o"
                  onClick={() => {
                    setPlan({ days: plan.days.map((x, i) => (i === picking ? null : x)) });
                    setPicking(null);
                  }}
                >
                  {DAYS[picking]} gününü boşalt
                </button>
              )}
            </div>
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
    </Page>
  );
}

const planKey = (p: Plan) => JSON.stringify([p.servings, p.budget, p.days]);

/** Bütçe haftaya yetmediyse bunu ve ne kadar gerektiğini söyler */
function MenuResult({ menu, plan, lists, delivery }: { menu: BudgetMenu; plan: Plan; /** Yalnızca fiyat listesi olan market: sebze ve teslimat dışarıda */ lists: boolean; delivery: boolean }) {
  if (menu.filled === 7) return null;
  const { weekFrom, filled } = menu;
  return (
    <div className="gapnote" role="status">
      {weekFrom != null && weekFrom > plan.budget ? (
        <p>
          <b>{tlRound(plan.budget)} yedi güne yetmiyor.</b>{' '}
          {filled ? `Bu bütçe${lists ? ', listede olmayan sebzeler hariç,' : ''} ${filled} akşam yemeğine yetiyor.` : `Bu bütçeyle ${delivery ? 'teslimatlı sipariş' : 'bir akşam yemeği bile'} çıkmıyor, planını değiştirmedik.`}{' '}
          {plan.servings} kişiye yedi akşam en az yaklaşık {tlRound(Math.ceil(weekFrom))} tutuyor{!lists && delivery ? ', teslimat dahil' : ''}.
        </p>
      ) : (
        <p><b>Yedi günü dolduracak yemek bulamadık.</b> Bütün malzemesinin fiyatı bilinen ve alerjen seçimlerine uyan {menu.choices} yemek var.</p>
      )}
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
    <label className="budget">
      Bütçen
      <input
        inputMode="numeric"
        autoComplete="off"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
      />
      TL
    </label>
  );
}
