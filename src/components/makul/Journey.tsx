import { catalog } from '@/lib/makul';
import { useMakul } from './MakulProvider';

/** Alışverişin neresindesin: liste, sepet, market, teslimat. Kurye takibi değildir, siparişi verdiğini kullanıcı işaretler */
export function Journey({ step }: { step: 1 | 2 | 3 }) {
  const { ready, state, cart, choice } = useMakul();
  const chosen = ready && choice ? choice.orders.map((o) => catalog.markets[o.market].name).join(', ') : '';
  const stops = [
    ['Liste', ready ? `${cart.length} ürün` : ''],
    ['Sepet', 'hazır'],
    ['Market', chosen],
    [ready && !state.delivery ? 'Mağaza' : 'Teslimat', ''],
  ];
  return (
    <div className="yol">
      <div className="hat" aria-hidden="true">
        <i className="git" style={{ width: `${(step / 3) * 100}%` }} />
        {stops.map(([name], i) => <i key={name} className={i < step ? 'd ok' : 'd'} style={{ left: `${(i / 3) * 100}%` }} />)}
        <i className="top" style={{ left: `${(step / 3) * 100}%` }} />
      </div>
      <ol aria-label="Alışverişin adımları">
        {stops.map(([name, note], i) => <li key={name} aria-current={i === step ? 'step' : undefined}><b>{name}</b>{note && <span>{note}</span>}</li>)}
      </ol>
    </div>
  );
}
