'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IZMIR, fullCatalog, normalize } from '@/lib/makul';
import { LIMITS, areaFor, emptyAddress, fullAddress, isComplete, provinceOf, provinces, shortAddress, type Address, type AddressLine } from '@/lib/makul/address';
import { useMakul } from './MakulProvider';
import { PinIcon } from './icons';

/** Seçili adresi yazar, dokununca adres penceresini açar */
export function AddressButton({ className = 't' }: { className?: string }) {
  const { state, hydrated, moving } = useMakul();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={`addr ${className}`} aria-haspopup="dialog" data-wait={!hydrated || undefined} onClick={() => setOpen(true)}>
        <PinIcon size={18} />
        <span>{moving ? 'Fiyatlar geliyor' : state.address ? <><span className="vh">Adresin: </span>{shortAddress(state.address)}</> : 'Adresini yaz'}</span>
      </button>
      {/* Renkli bloğun biçimleri pencereye bulaşmasın diye sayfanın sonuna çizilir */}
      {open && createPortal(<AddressDialog onClose={() => setOpen(false)} />, document.querySelector('.mm') ?? document.body)}
    </>
  );
}

type Places = Record<string, string[]>;
type Errors = Partial<Record<keyof Address, string>>;
const NEEDED = [['il', 'İlini seç'], ['ilce', 'İlçeni seç'], ['mahalle', 'Mahalleni seç'], ['sokak', 'Cadde ya da sokak adını yaz'], ['kapi', 'Kapı numarasını yaz']] as const;

function AddressDialog({ onClose }: { onClose: () => void }) {
  const { state, goTo, moving, notify, cart } = useMakul();
  const dialog = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<Address>(state.address ?? emptyAddress());
  const [errors, setErrors] = useState<Errors>({});
  const { il, ilce } = form;
  const set = (change: Partial<Address>) => {
    setForm((f) => ({ ...f, ...change }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in change))));
  };
  const [places, setPlaces] = useState<Places | null>(null);
  const [failed, setFailed] = useState(false);
  const province = provinceOf(il);
  const code = province?.[0];

  useEffect(() => dialog.current?.showModal(), []);
  useEffect(() => {
    setPlaces(null);
    setFailed(false);
    if (!code) return;
    const stop = new AbortController();
    fetch(`/adres/${code}.json`, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`adres ${r.status}`))))
      .then(setPlaces)
      .catch(() => !stop.signal.aborted && setFailed(true));
    return () => stop.abort();
  }, [code]);

  const address = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()])) as unknown as Address;
  const area = ilce ? areaFor(address, fullCatalog) : null;
  const save = async (e: FormEvent) => {
    e.preventDefault();
    const wrong = Object.fromEntries(NEEDED.filter(([k]) => !address[k])) as Errors;
    setErrors(wrong);
    const first = NEEDED.find(([k]) => wrong[k]);
    if (first) return document.getElementById(`adres-${first[0]}`)?.focus();
    if (!area) return;
    const moved = area !== (state.area ?? fullCatalog.areas[0]);
    if (!(await goTo(address))) return;
    dialog.current?.close();
    notify(moved && cart.length ? 'Adresin kaydedildi. Sepetin duruyor, tutarlar yeni adrese göre.' : 'Adresin kaydedildi');
  };

  const field = (key: keyof Address, name: ReactNode, input: ReactNode) => (
    <div className="f">
      <label htmlFor={`adres-${key}`}>{name}</label>
      {input}
      {errors[key] && <small className="miss" id={`adres-${key}-hata`}>{errors[key]}</small>}
    </div>
  );
  const common = (key: keyof Address) => ({ id: `adres-${key}`, 'aria-invalid': Boolean(errors[key]), 'aria-describedby': errors[key] ? `adres-${key}-hata` : undefined });
  // Alanların `name` değeri yok: betik yüklenmeden gönderilse bile adres bağlantıya yazılmaz
  const line = (key: AddressLine, name: ReactNode, hint = '') =>
    field(key, name, <input {...common(key)} value={form[key]} maxLength={LIMITS[key]} placeholder={hint} autoComplete="off" onChange={(e) => set({ [key]: e.target.value })} />);
  const free = <i>isteğe bağlı</i>;

  return (
    <dialog ref={dialog} {...{ closedby: 'any' }} onClose={onClose} aria-labelledby="adres">
      <form onSubmit={save} className="addrform" noValidate>
        <div className="row bartop">
          <h2 className="g" id="adres">Adresin</h2>
          <button type="button" className="o" onClick={() => dialog.current?.close()}>Kapat</button>
        </div>
        <p className="sub">Adresin bu cihazda kalır, markete biz göndermeyiz.</p>
        {field('il', 'İl', <Finder {...common('il')} value={il} options={PROVINCES} onPick={(x) => x !== il && set({ il: x, ilce: '', mahalle: '' })} />)}
        {field('ilce', 'İlçe', <Finder {...common('ilce')} disabled={!province} value={ilce} options={province?.[2] ?? []} onPick={(x) => x !== ilce && set({ ilce: x, mahalle: '' })} />)}
        {failed
          ? line('mahalle', 'Mahalle ya da köy', 'Liste alınamadı, adını yaz')
          : field('mahalle', 'Mahalle ya da köy', <Finder {...common('mahalle')} disabled={!ilce || !places} hint={ilce && !places ? 'Mahalleler geliyor' : undefined} value={form.mahalle} options={places?.[ilce] ?? []} onPick={(x) => set({ mahalle: x })} />)}
        {line('sokak', 'Cadde ya da sokak', 'Örnek: Lale Sokak')}
        <div className="trio">
          {line('kapi', <>Kapı no <i>zorunlu</i></>, '12/A')}
          {line('kat', <>Kat {free}</>)}
          {line('daire', <>Daire {free}</>)}
        </div>
        {line('bina', <>Bina ya da site adı {free}</>)}
        {line('tarif', <>Adres tarifi {free}</>, 'Örnek: Fırının yanındaki sokak')}
        {isComplete(address) && <p className="fulladdr sum">{fullAddress(address)}</p>}
        <p className="sub" role="status">
          {!ilce
            ? ''
            : !area
              ? 'Bu adrese hizmet veren bir marketin fiyatı henüz bizde yok.'
              : !fullCatalog.isSample
                ? ''
                : il === IZMIR
                  ? 'İZMAR mağazalarının gerçek fiyatlarını göreceksin. Teslimat ve şube bilgisi bizde yok.'
                  : 'Bu adres için henüz gerçek fiyat yok. Örnek marketleri göreceksin, bunlar adresine gerçekte teslimat yapmaz.'}
        </p>
        <button type="submit" className="b" disabled={moving}>{moving ? 'Fiyatlar geliyor' : 'Adresimi kaydet'}</button>
        {state.address && (
          <button type="button" className="t" disabled={moving} onClick={async () => { if (await goTo(null)) { dialog.current?.close(); notify('Adresin silindi'); } }}>Adresimi sil</button>
        )}
      </form>
    </dialog>
  );
}

const PROVINCES = provinces.map((p) => p[1]);
/** Listeden seçtirir, yazınca süzer. "uskudar" yazan da Üsküdar'ı bulur */
function Finder({ value, options, onPick, hint = 'Yaz ya da seç', id, ...rest }: {
  id: string; value: string; options: string[]; onPick: (x: string) => void; hint?: string; disabled?: boolean; 'aria-invalid': boolean; 'aria-describedby'?: string;
}) {
  /** null: liste kapalı */
  const [text, setText] = useState<string | null>(null);
  const [at, setAt] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const shown = useMemo(() => {
    const q = normalize((text ?? '').trim());
    if (!q) return options;
    const start = (x: string) => (normalize(x).startsWith(q) ? 0 : 1);
    return options.filter((x) => normalize(x).includes(q)).sort((a, b) => start(a) - start(b));
  }, [text, options]);
  const open = text != null;
  useEffect(() => {
    if (open) list.current?.children[at]?.scrollIntoView({ block: 'nearest' });
  }, [open, at]);
  const pick = (x: string) => {
    onPick(x);
    setText(null);
  };
  return (
    <>
      <input
        {...rest}
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-liste`}
        aria-autocomplete="list"
        aria-activedescendant={open && shown[at] ? `${id}-${at}` : undefined}
        autoComplete="off"
        placeholder={open && value ? value : hint}
        value={text ?? value}
        onClick={() => { if (!open) { setText(''); setAt(Math.max(0, options.indexOf(value))); } }}
        onChange={(e) => { setText(e.target.value); setAt(0); }}
        onBlur={() => {
          // Adı tam yazıp listeye dokunmadan geçen de seçmiş sayılır
          const exact = text && options.find((x) => normalize(x) === normalize(text.trim()));
          if (exact) onPick(exact);
          setText(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (!open) { setText(''); setAt(Math.max(0, options.indexOf(value))); }
            else setAt(Math.min(Math.max(0, at + (e.key === 'ArrowDown' ? 1 : -1)), Math.max(0, shown.length - 1)));
          } else if (e.key === 'Enter' && open) {
            e.preventDefault();
            if (shown[at]) pick(shown[at]);
          } else if (e.key === 'Escape' && open) {
            e.preventDefault();
            setText(null);
          }
        }}
      />
      {open && (
        <ul ref={list} className="finds" id={`${id}-liste`} role="listbox" onMouseDown={(e) => e.preventDefault()}>
          {shown.map((x, i) => <li key={x} id={`${id}-${i}`} role="option" aria-selected={i === at} onClick={() => pick(x)}>{x}</li>)}
        </ul>
      )}
      {open && !shown.length && <small role="status">Listede yok. Yazımını kontrol et.</small>}
    </>
  );
}
