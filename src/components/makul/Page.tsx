import type { ReactNode } from 'react';
import { DataNotice } from './PriceInfo';

/** Üstte bölüm renginde blok, altında sakin beyaz içerik. `side`: geniş ekranda bloğun sağına geçen kısım. `front`: ana sayfada bloğun yanındaki karolar */
export function Page({ zone, zoneClass = '', front, side, children }: { zone?: ReactNode; side?: ReactNode; zoneClass?: string; front?: ReactNode; children?: ReactNode }) {
  const block = zone && <div className={`zone ${zoneClass}`}>{side ? <div className="w two"><div className="col">{zone}</div><div className="col">{side}</div></div> : <div className="w">{zone}</div>}</div>;
  return (
    <>
      {front ? <div className="front">{block}{front}</div> : block}
      <div className="w page">
        <DataNotice />
        {children}
      </div>
    </>
  );
}
