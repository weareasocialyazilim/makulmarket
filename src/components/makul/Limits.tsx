import { catalog, tl, tlRound, type Order } from '@/lib/makul';

/** Siparişin minimum sepete ve ücretsiz teslimata ne kadar kaldığı. Kuralı bilinmeyen market için uydurmaz */
export function Limits({ orders }: { orders: Order[] }) {
  if (!orders.length) return null;
  return (
    <div className="limits">
      {orders.map((o) => {
        const name = catalog.markets[o.market].name;
        const d = o.delivery;
        if (!d) return <p key={o.market}>{name}: minimum sepetini ve teslimat ücretini bilmiyoruz.</p>;
        const { min, freeOver } = d.option;
        const goal = d.ok ? freeOver : min;
        const left = goal - o.subtotal;
        const open = left > 0 && (!d.ok || o.fee > 0);
        return (
          <div key={o.market}>
            <p>
              {!d.ok ? <b>{name} minimum sepetine {tlRound(left)} kaldı</b>
                : open ? <b>{name} ücretsiz teslimatına {tlRound(left)} kaldı</b>
                  : o.fee ? <b>{name} minimum sepeti tamam</b> : <b>{name} teslimatı ücretsiz</b>}
            </p>
            {open && <div className="bar" aria-hidden="true"><i style={{ width: `${Math.min(100, (o.subtotal / goal) * 100)}%` }} /></div>}
            <small>
              {d.ok && open ? `${tlRound(min)} minimum sepeti geçtin. ` : ''}
              {!d.ok ? `En az ${tlRound(min)} gerekiyor.` : open ? `${tlRound(freeOver)} üstü ücretsiz, şimdi ${tl(o.fee)}.` : o.fee ? `Teslimat ${tl(o.fee)}${freeOver ? '' : ', ücretsiz sınırı yok'}.` : `${tlRound(min)} minimum sepeti geçtin.`}
            </small>
          </div>
        );
      })}
      {catalog.isSample && <small>Örnek teslimat kuralları, gerçek marketlerin değil.</small>}
    </div>
  );
}
