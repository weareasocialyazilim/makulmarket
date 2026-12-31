import list from '@/content/iller.json';
import type { Catalog } from './types';
import { IZMIR } from './izmir';
import { serves } from './view';

/** Açık adres kişisel veridir: yalnızca bu cihazda durur; hesaba, sunucuya, bağlantılara ve paylaşılan listeye girmez */
export interface Address {
  il: string;
  ilce: string;
  mahalle: string;
  /** Cadde ya da sokak */
  sokak: string;
  kapi: string;
  /** Buradan sonrası isteğe bağlı */
  bina: string;
  kat: string;
  daire: string;
  tarif: string;
}
export type AddressLine = Exclude<keyof Address, 'il' | 'ilce'>;
/** Yazılabilecek en uzun hâlleri */
export const LIMITS: Record<AddressLine, number> = { mahalle: 120, sokak: 120, kapi: 20, bina: 80, kat: 10, daire: 10, tarif: 200 };
export const emptyAddress = (il = ''): Address => ({ il, ilce: '', mahalle: '', sokak: '', kapi: '', bina: '', kat: '', daire: '', tarif: '' });

/** Plaka kodu, il, ilçeler */
export const provinces = list as unknown as [number, string, string[]][];
export const provinceOf = (il: string) => provinces.find((p) => p[1] === il);

export function restoreAddress(raw: unknown): Address | null {
  const a = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const p = typeof a.il === 'string' ? provinceOf(a.il) : undefined;
  if (!p) return null;
  const next = emptyAddress(p[1]);
  if (typeof a.ilce !== 'string' || !p[2].includes(a.ilce)) return next;
  next.ilce = a.ilce;
  for (const k of Object.keys(LIMITS) as AddressLine[]) if (typeof a[k] === 'string') next[k] = (a[k] as string).trim().slice(0, LIMITS[k]);
  return next;
}

/** Eski kayıtlarda yalnızca il olabilir */
export const isComplete = (a: Address) => Boolean(a.il && a.ilce && a.mahalle.trim() && a.sokak.trim() && a.kapi.trim());

/** "Kadıköy, İstanbul": fiyatların bağlandığı kısım */
export const placeText = (a: Address) => (a.ilce ? `${a.ilce}, ${a.il}` : a.il);
/** Sayfaların başındaki kısa hâli: yanlış adres bir bakışta fark edilsin */
export const shortAddress = (a: Address) => (isComplete(a) ? `${a.sokak} No: ${a.kapi}` : placeText(a));
/** Markete yapıştırılacak açık adres */
export const fullAddress = (a: Address) => {
  const area = a.mahalle && !/köyü$/i.test(a.mahalle) ? `${a.mahalle} Mah.` : a.mahalle;
  const door = [`${a.sokak} No: ${a.kapi}`, a.bina, a.kat && `Kat: ${a.kat}`, a.daire && `Daire: ${a.daire}`].filter(Boolean).join(', ');
  return `${area}, ${door}, ${a.ilce}/${a.il}${a.tarif ? `\nTarif: ${a.tarif}` : ''}`;
};

/**
 * Adreste hangi fiyatlar geçerli? Örnek veride İzmir İZMAR'ın gerçek listesiyle, diğer iller örnek marketlerle çalışır.
 * Gerçek veride adrese hizmet veren market yoksa null döner: başka yerin fiyatı bu adresinmiş gibi gösterilmez.
 */
export function areaFor(a: Address, full: Pick<Catalog, 'isSample' | 'areas' | 'markets'>): string | null {
  if (full.isSample) return a.il === IZMIR ? IZMIR : full.areas[0];
  const where = placeText(a);
  return full.markets.some((m) => serves(m.areas, where)) ? where : null;
}
