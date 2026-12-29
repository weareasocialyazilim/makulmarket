'use client';

import Link from 'next/link';
import { Page } from './Page';
import { PastBaskets } from './PastBaskets';

export function EmptyCart() {
  return (
    <Page
      zone={
        <>
          <h1>Sepetin boş</h1>
          <p>Bir yemek söyle, haftanı planla ya da ürün ekle.</p>
          <div className="row acts">
            <Link className="b" href="/yemek">Yemek söyle</Link>
            <Link className="o" href="/plan">Haftalık plan</Link>
            <Link className="o" href="/alisveris">Alışveriş</Link>
          </div>
        </>
      }
    >
      <PastBaskets />
    </Page>
  );
}
