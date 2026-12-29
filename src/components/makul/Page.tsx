import type { ReactNode } from 'react';
import { DataNotice } from './PriceInfo';

/** Üstte bölüm renginde blok, altında sakin beyaz içerik. `front`: ana sayfada bloğun yanındaki karolar */
export function Page({ zone, zoneClass = '', front, children }: { zone?: ReactNode; zoneClass?: string; front?: ReactNode; children?: ReactNode }) {
  const block = zone && <div className={`zone ${zoneClass}`}><div className="w">{zone}</div></div>;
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
