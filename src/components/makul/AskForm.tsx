'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { engine, parseShoppingList } from '@/lib/makul';
import { CameraIcon, MicIcon, UpIcon } from './icons';
import { useMakul } from './MakulProvider';
import { handOver } from './pending-list';
import { useSpeech } from './useSpeech';

/** [düğmede yazan, aranan] */
const EXAMPLES = [['Karnıyarık ve pilav', '4 kişilik karnıyarık ve pilav'], ['6 kişilik fasulye', '6 kişilik kuru fasulye']];

/** Yemek yerine ürün yazılmış mı: "2 kg domates, süt". Tek bir yemek adı liste sayılmaz */
function isList(q: string) {
  const { items } = parseShoppingList(q);
  if (!items.length || items.some((x) => !x.sure)) return false;
  return !engine.parseDishes(q).recipes.length || (items.length > 1 && /(?:^|[\s\d])(?:kg|kilo|gr|gram|litre|lt|paket|adet|tane|demet)(?=[\s,]|$)/i.test(q));
}

export function AskForm() {
  const { state, ready, search, notify } = useMakul();
  const router = useRouter();
  const [text, setText] = useState('');
  useEffect(() => {
    if (ready) setText(state.query);
  }, [ready, state.query]);

  const go = (value: string) => {
    const q = value.trim();
    setText(q);
    if (!q) return notify('Önce bir yemek yaz.');
    if (isList(q)) {
      handOver(q);
      setText('');
      return router.push('/liste-ekle');
    }
    search(q);
    router.push('/yemek');
  };

  const { supported, listening, toggle } = useSpeech({ onText: setText, onDone: go, onProblem: notify });

  return (
    <>
      <form
        className="ask"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          go(text);
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Ne yemek istiyorsun?"
          placeholder="4 kişilik karnıyarık"
          autoComplete="off"
          enterKeyHint="go"
          maxLength={200}
        />
        {supported && (
          <button type="button" className={`mic ${listening ? 'on' : ''}`} onClick={toggle} aria-label={listening ? 'Dinlemeyi bitir' : 'Sesle söyle'}>
            <MicIcon size={23} />
          </button>
        )}
        <button type="submit" className="go" aria-label="Malzemeleri çıkar"><UpIcon size={22} /></button>
      </form>
      {listening && <p className="voice" role="status"><b>Dinliyoruz.</b> Sesi yazıya tarayıcın çevirir, bunun için kendi sunucusunu kullanabilir.</p>}
      <div className="hint">
        {EXAMPLES.map(([label, query]) => (
          <button type="button" key={label} onClick={() => go(query)}>{label}</button>
        ))}
        <Link href="/liste-ekle"><CameraIcon size={20} />Hazır listem var</Link>
      </div>
    </>
  );
}
