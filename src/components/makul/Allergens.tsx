'use client';

import Link from 'next/link';
import { catalog } from '@/lib/makul';
import { ALLERGENS, isShelfFood, shelfWarnings, type AllergenId, type AllergenWarning } from '@/lib/makul/allergens';
import { useMakul } from './MakulProvider';

const names = (list: AllergenWarning[]) => list.map((w) => ALLERGENS[w.allergen].toLocaleLowerCase('tr')).join(', ');

/** Malzeme ya da yemek yanında kısa uyarı. Uyarı yoksa hiçbir şey yazmaz; "güvenli" demez */
export function WarningText({ warnings, unverified, what = 'Bu yemeğin alerjen bilgisi bilinmiyor, etiketleri kontrol et' }: { warnings: AllergenWarning[]; unverified?: boolean; what?: string }) {
  const { state } = useMakul();
  const sure = warnings.filter((w) => w.level === 'contains');
  const may = warnings.filter((w) => w.level === 'may');
  // Malzemesi bizim listemizden gelmeyen yemekte eşleşme olmaması hiçbir şey söylemez
  const unknown = unverified && state.allergens.length > 0;
  if (!warnings.length && !unknown) return null;
  return (
    <span className="alg">
      {sure.length > 0 && <b>Alerjen: {names(sure)} içerir</b>}
      {may.length > 0 && <span>{names(may)} içerebilir</span>}
      {unknown && <span>{what}</span>}
    </span>
  );
}

/** Ürün satırındaki uyarı. Markalı ürünün içindekiler listesi elimizde olmadığı için bunu da yazar */
export function ProductWarning({ id }: { id: string }) {
  const { state } = useMakul();
  const p = catalog.products[id];
  return <WarningText warnings={shelfWarnings(p, state.allergens)} unverified={isShelfFood(p)} what="Alerjen bilgisi bilinmiyor, etiketi kontrol et" />;
}

export function AllergenNotice() {
  const { state } = useMakul();
  if (!state.allergens.length) return null;
  return (
    <p className="algnote" role="note">
      <b>Uyarılar eksik olabilir.</b> Uyarı görünmemesi o alerjenin bulunmadığı anlamına gelmez. Satın almadan önce
      ürünün etiketini mutlaka kontrol et. Bu bilgi tıbbi tavsiye değildir. <Link href="/profil#alerjen">Seçimini değiştir</Link>
    </p>
  );
}

export function AllergenPicker() {
  const { state, update } = useMakul();
  const toggle = (id: AllergenId) =>
    update((s) => ({
      allergens: s.allergens.includes(id) ? s.allergens.filter((x) => x !== id) : [...s.allergens, id],
      plan: { ...s.plan, log: null },
    }));
  return (
    <section id="alerjen">
      <h2>Alerjenlerim</h2>
      <p className="sub">
        Seçtiklerini içerdiğini bildiğimiz yemek ve ürünlerde uyarı gösteririz. Seçimin yalnızca bu cihazda kalır, bize gönderilmez.
      </p>
      <ul className="algs">
        {(Object.keys(ALLERGENS) as AllergenId[]).map((id) => (
          <li key={id}>
            <label className="chk">
              <input type="checkbox" checked={state.allergens.includes(id)} onChange={() => toggle(id)} />
              {ALLERGENS[id]}
            </label>
          </li>
        ))}
      </ul>
      <p className="algnote" role="note">
        <b>Uyarılar eksik olabilir.</b> Uyarı görünmemesi o alerjenin bulunmadığı anlamına gelmez. Satın almadan önce
        ürünün etiketini mutlaka kontrol et. Ciddi alerjin varsa doktorunun önerisine uy.
      </p>
    </section>
  );
}
