'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MicIcon, UpIcon } from './icons';
import { useMakul } from './MakulProvider';

/** [düğmede yazan, aranan] */
const EXAMPLES = [['Karnıyarık ve pilav', '4 kişilik karnıyarık ve pilav'], ['6 kişilik fasulye', '6 kişilik kuru fasulye']];

interface Recognition {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

const speechApi = () => {
  const w = window as unknown as Record<string, (new () => Recognition) | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

export function AskForm() {
  const { state, ready, search, notify } = useMakul();
  const router = useRouter();
  const [text, setText] = useState('');
  const [canListen, setCanListen] = useState(false);
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognition | null>(null);

  useEffect(() => setCanListen(Boolean(speechApi())), []);
  useEffect(() => {
    if (ready) setText(state.query);
  }, [ready, state.query]);
  useEffect(() => () => recognition.current?.abort(), []);

  const go = (value: string) => {
    const q = value.trim();
    setText(q);
    if (!q) return notify('Önce bir yemek yaz.');
    search(q);
    router.push('/yemek');
  };

  const listen = () => {
    if (listening) return recognition.current?.stop();
    const Api = speechApi();
    if (!Api) return;
    const r = new Api();
    let heard = '';
    let failed = false;
    r.lang = 'tr-TR';
    r.interimResults = true;
    r.onresult = (e) => {
      heard = Array.from(e.results, (x) => x[0].transcript).join(' ');
      setText(heard);
    };
    r.onerror = (e) => {
      failed = true;
      if (e.error !== 'aborted') {
        notify(e.error === 'not-allowed' ? 'Mikrofon izni kapalı, yazarak devam et.' : 'Seni duyamadık, tekrar dene ya da yaz.');
      }
    };
    r.onend = () => {
      setListening(false);
      if (heard && !failed) go(heard);
    };
    recognition.current = r;
    try {
      r.start();
      setListening(true);
    } catch {
      notify('Mikrofon açılamadı, yazarak devam et.');
    }
  };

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
          placeholder="4 kişilik karnıyarık ve pilav"
          autoComplete="off"
          enterKeyHint="go"
          maxLength={200}
        />
        {canListen && (
          <button type="button" className={`mic ${listening ? 'on' : ''}`} onClick={listen} aria-label={listening ? 'Dinlemeyi bitir' : 'Sesle söyle'}>
            <MicIcon size={23} />
          </button>
        )}
        <button type="submit" className="go" aria-label="Malzemeleri çıkar"><UpIcon size={22} /></button>
      </form>
      <div className="hint">
        {EXAMPLES.map(([label, query]) => (
          <button type="button" key={label} onClick={() => go(query)}>{label}</button>
        ))}
      </div>
    </>
  );
}
