import { tl, tlRound } from '@/lib/makul';

export interface PricePoint { name: string; value: number }

/** Fiyat çizgisi: her nokta bir market, mercan top en ucuzu. Logodaki topla aynı fikir. Yalnızca karşılaştırılabilir tutarlar verilir.
 * `shown`: en düşük tutar hemen üstte büyük yazıyor. Tekrar edilmez, uçta aradaki fark yazar */
export function PriceLine({ points, exact, shown }: { points: PricePoint[]; exact?: boolean; shown?: boolean }) {
  const list = [...points].sort((a, b) => a.value - b.value);
  const low = list[0];
  const high = list[list.length - 1];
  if (list.length < 3 || high.value - low.value < 0.01) return null;
  const say = exact ? tl : tlRound;
  const at = (v: number) => `${((v - low.value) / (high.value - low.value)) * 100}%`;
  return (
    <div className="pline" role="img" aria-label={`${list.length} market. En ucuzu ${low.name}, ${say(low.value)}. En pahalısı ${high.name}, ${say(high.value)}.`}>
      <div className="rail" aria-hidden="true">
        {list.slice(1).map((p, i) => <i key={p.name} style={{ left: at(p.value), animationDelay: `${i * 45}ms` }} />)}
        <i className="ball" />
      </div>
      <div className="ends" aria-hidden="true">
        <span><b>{shown ? 'En ucuzu' : say(low.value)}</b>{low.name}</span>
        <span><b>{shown ? `${say(high.value - low.value)} fazla` : say(high.value)}</b>{high.name}</span>
      </div>
    </div>
  );
}
