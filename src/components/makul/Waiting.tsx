'use client';

import { useLinkStatus } from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { Journey } from './Journey';
import { Page } from './Page';

/** Süre dolunca true olur; bekleme uzarsa ne olduğunu söylemek için */
export function useSlow(ms = 6000) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), ms);
    return () => clearTimeout(timer);
  }, [ms]);
  return slow;
}

export function SlowNote() {
  return useSlow() ? <p className="slow" role="status">Bağlantın yavaş görünüyor, hâlâ deniyoruz.</p> : null;
}

/** Gelecek satırların yeri. Hemen gelirse hiç görünmez */
export function BoneRows({ count, className = 'li' }: { count: number; className?: 'li' | 'shelf' }) {
  return (
    <ul className={`${className} bones`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}><span className="nm"><i style={{ width: `${70 - (i % 3) * 14}%` }} /><i style={{ width: '38%' }} /></span><i className="bone-pr" /></li>
      ))}
    </ul>
  );
}

/** Kayıtlı sepet okunana kadar sayfanın kendi düzeni durur. `children`: arama motorlarının da görmesi gereken bağlantılar */
export function WaitingPage({ title, plan, step, children }: { title: string; plan?: boolean; step?: 1 | 2; children?: ReactNode }) {
  return (
    <Page
      zoneClass={`wait ${plan ? 'plan' : ''}`}
      zone={
        <>
          {step && <Journey step={step} />}
          {plan ? <div className="plantop"><h1>{title}</h1></div> : <h1>{title}</h1>}
          <div className="bones" aria-hidden="true"><i className="bone-big" /><i style={{ width: '80%' }} /><i className="bone-b" /></div>
          <p className="vh" role="status">Yükleniyor</p>
          <SlowNote />
        </>
      }
    >
      <BoneRows count={plan ? 7 : 5} />
      {children}
    </Page>
  );
}

/** Bağlantının içine konur: sayfa sunucudan beklenirken yanında mercan top atar */
export function LinkWait() {
  const { pending } = useLinkStatus();
  return pending ? <i className="linkwait" role="status" aria-label="Açılıyor" /> : null;
}

export function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const read = () => setOnline(navigator.onLine);
    read();
    addEventListener('online', read);
    addEventListener('offline', read);
    return () => {
      removeEventListener('online', read);
      removeEventListener('offline', read);
    };
  }, []);
  return online;
}
