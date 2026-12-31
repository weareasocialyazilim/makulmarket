'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { IZMIR, catalog, clampServings, engine, formatAmount, inIzmir, izmirData, recipes, tl, type CartLine, type Meal } from '@/lib/makul';
import { HAL_SOURCE, halPart } from '@/lib/makul/hal';
import { IZMAR_SOURCE } from '@/lib/makul/izmar';
import { useMakul } from './MakulProvider';
import { Page } from './Page';
import { WaitingPage } from './Waiting';

const nameOf = (id: string) => catalog.products[id].name.toLocaleLowerCase('tr');
export const dayOf = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });

/** Yemeğin İZMAR listesinde bulunmayan malzemeleri ve miktarları */
export const missingOf = (meal: Meal): Record<string, number> =>
  Object.fromEntries(engine.ingredientsOf(meal).filter((i) => !engine.hasPrice(i.product)).map((i) => [i.product, i.amount]));
export const missingInCart = (cart: CartLine[]): Record<string, number> =>
  Object.fromEntries(cart.filter((x) => !engine.hasPrice(x.product)).map((x) => [x.product, x.count * catalog.products[x.product].pack]));

/** Yemek satırlarında kısa hâli */
export function MissingNames({ meal }: { meal: Meal }) {
  if (!inIzmir()) return null;
  const names = Object.keys(missingOf(meal)).map(nameOf);
  if (!names.length) return null;
  return <small>İZMAR’da yok: {names.slice(0, 3).join(', ')}{names.length > 3 && ` ve ${names.length - 3} malzeme`}</small>;
}

/** Eksik toplam tam sanılmasın: bulunmayanları adıyla, hal fiyatını toplamdan ayrı yazar */
export function MissingNote({ needs, some, servings, left }: { needs: Record<string, number>; some: boolean; servings?: number; /** Haftalık planda bütçeden kalan */ left?: number }) {
  const hal = izmirData()?.hal;
  const ids = Object.keys(needs);
  if (!hal || !ids.length) return null;
  const veg = halPart(needs, hal.prices);
  return (
    <div className="gapnote" role="status">
      <p><b>{!some ? 'Tutar hesaplanamıyor.' : left != null ? 'Bütçe hesabı bunları kapsamıyor.' : 'Bu tutar eksik.'}</b> İZMAR listesinde yok: {ids.map(nameOf).join(', ')}.</p>
      {veg.rows.length > 0 && (
        <p>
          <b>Hal fiyatıyla ayrıca yaklaşık {tl(veg.total)}</b>{servings && servings > 1 ? `, kişi başı ${tl(veg.total / servings)}` : ''}
          {veg.missing.length > 0 && ` (${veg.missing.map(nameOf).join(', ')} hariç)`}. {left != null && left >= 0 && left < veg.total && 'Kalan bütçen buna yetmeyebilir. '}Hal fiyatı toptandır, markette genelde daha pahalıdır.
        </p>
      )}
    </div>
  );
}

/** Sepette ve listede hal fiyatının dökümü */
export function HalSection({ needs }: { needs: Record<string, number> }) {
  const hal = izmirData()?.hal;
  const rows = hal ? halPart(needs, hal.prices).rows : [];
  if (!hal || !rows.length) return null;
  return (
    <section>
      <h2>Listede olmayanlar, hal fiyatıyla</h2>
      <p className="sub">İzmir sebze halinin {dayOf(hal.date)} bültenindeki ortalama toptan fiyat. Market fiyatı değildir, tutara eklenmez.</p>
      <ul className="li">
        {rows.map((x) => (
          <li key={x.id}>
            <div className="nm">{catalog.products[x.id].name}<small>{formatAmount(catalog, x.id, x.amount)}, bültendeki adı {x.name}</small></div>
            <span className="num">~{tl(x.cost)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** İzmir'e geçiren ya da örnek marketlere döndüren düğme. Liste inmeden bölge değişmez */
export function SwitchArea({ to, className = 't', children }: { to: string | null; className?: string; children: string }) {
  const { goTo, moving } = useMakul();
  return <button type="button" className={className} disabled={moving} onClick={() => goTo(to)}>{moving ? 'Fiyatlar geliyor' : children}</button>;
}

/** Kaynak, lisans ve listenin neyi kapsamadığı. İzmir'de her sayfanın sonunda durur */
export function IzmirCredit() {
  const { ready } = useMakul();
  if (!ready || !inIzmir()) return null;
  return (
    <p className="sub credit">
      Fiyatlar canlı değil, bugünkü fiyat farklı olabilir. Stok, şube ve teslimat bilgisi listede yok.{' '}
      Kaynak: <a href={IZMAR_SOURCE.page} target="_blank" rel="noopener noreferrer">İzmir Büyükşehir Belediyesi Açık Veri Portalı, İZMAR Ürünler ve Fiyat Bilgileri</a> ve <a href={HAL_SOURCE} target="_blank" rel="noopener noreferrer">Sebze ve Meyve Hal Fiyatları</a>.{' '}
      Lisans: <a href={IZMAR_SOURCE.licence} target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Adlardaki fazla boşluklar düzeltildi, ürünleri reyonlara biz ayırdık. Bu site belediyenin ya da İZMAR’ın resmî sitesi değildir.
    </p>
  );
}

/** Eski /izmar bağlantıları: İzmir'e geçer, yemek yazılıysa o yemeği açar */
export function IzmirGate() {
  const { hydrated, goTo, update, moving, state } = useMakul();
  const router = useRouter();
  useEffect(() => {
    if (!hydrated) return;
    const params = new URLSearchParams(location.search);
    const recipe = Object.values(recipes).find((r) => r.slug === params.get('yemek'));
    if (recipe && params.get('kisi')) update({ servings: clampServings(Number(params.get('kisi')) || 4) });
    void goTo(IZMIR).then((ok) => ok && router.replace(recipe ? `/yemek/${recipe.slug}` : '/'));
  }, [hydrated, goTo, update, router]);
  if (!hydrated || moving || state.area === IZMIR) return <WaitingPage title="İzmir fiyatları geliyor" />;
  return <Page zone={<><h1>Fiyat listesi alınamadı</h1><p>Bağlantını kontrol edip yeniden dene.</p><SwitchArea to={IZMIR} className="b">Tekrar dene</SwitchArea></>} />;
}
