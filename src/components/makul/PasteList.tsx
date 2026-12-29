'use client';

import { useState } from 'react';
import { catalog, formatCount, parseShoppingList } from '@/lib/makul';
import type { ParsedList } from '@/lib/makul/shopping-list';
import { productWarnings } from '@/lib/makul/allergens';
import { WarningText } from './Allergens';
import { useMakul } from './MakulProvider';

/** Yazılı listeyi ürünlere çevirir, kullanıcı onaylayınca sepete ekler */
export function PasteList() {
  const { state, update, notify } = useMakul();
  const [text, setText] = useState('');
  const [found, setFound] = useState<ParsedList | null>(null);
  const [picked, setPicked] = useState<boolean[]>([]);

  const read = () => {
    const next = parseShoppingList(text);
    setFound(next);
    setPicked(next.items.map((x) => x.sure));
  };
  const chosen = found?.items.filter((_, i) => picked[i]) ?? [];
  const add = () => {
    update((s) => {
      const extra = { ...s.extra };
      for (const x of chosen) {
        extra[x.product] = (extra[x.product] ?? 0) + x.count;
        if (!extra[x.product]) delete extra[x.product];
      }
      return { extra };
    });
    notify(`${chosen.length} ürün sepete eklendi`);
    setFound(null);
    setText('');
  };

  return (
    <details className="paste">
      <summary>Yazılı listeni yapıştır</summary>
      <label className="f">
        Alışveriş listen
        <textarea
          rows={5}
          maxLength={5000}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setFound(null);
          }}
          placeholder={'2 kg domates\n1 litre süt\n10 yumurta'}
        />
      </label>
      {!found && <button type="button" className="b" disabled={!text.trim()} onClick={read}>Ürünleri bul</button>}
      {found && (
        <div aria-live="polite">
          {found.items.length > 0 ? (
            <ul className="li">
              {found.items.map((x, i) => (
                <li key={`${x.product}-${x.sure}`}>
                  <label className="chk nm">
                    <input type="checkbox" checked={picked[i]} onChange={() => setPicked(picked.map((p, j) => (i === j ? !p : p)))} />
                    <span>
                      {catalog.products[x.product].name}
                      <small>
                        “{x.text}” yazmışsın.{!x.sure && ' Bu ürün mü? Doğruysa işaretle.'}
                        {x.guessed && ' Miktarı tahmin ettik.'}
                      </small>
                      <WarningText warnings={productWarnings(x.product, state.allergens)} />
                    </span>
                  </label>
                  <span className="num">{formatCount(catalog, x.product, x.count)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="sub">Listede tanıdığımız bir ürün bulamadık.</p>
          )}
          {found.unknown.length > 0 && (
            <p className="say">
              <b>Bunları bulamadık:</b> {found.unknown.join(', ')}
            </p>
          )}
          {found.items.length > 0 && (
            <button type="button" className="b" disabled={!chosen.length} onClick={add}>{chosen.length} ürünü sepete ekle</button>
          )}
        </div>
      )}
    </details>
  );
}
