'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMakul } from './MakulProvider';

const EXAMPLES = ['4 kişilik karnıyarık ve pilav', '6 kişilik kuru fasulye'];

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
        <div className="field">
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
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <rect x="9" y="2.5" width="6" height="11.5" rx="3" />
              <path d="M5 11.5a7 7 0 0 0 14 0M12 18.5v3" />
            </svg>
          </button>
        )}
        </div>
        <button type="submit" className="b go">Malzemeleri çıkar</button>
      </form>
      <p className="hint">
        {canListen ? 'Yaz ya da mikrofona söyle.' : 'Telefonda klavyenin mikrofonuyla da söyleyebilirsin.'} Dene:
        {EXAMPLES.map((x) => (
          <button type="button" key={x} onClick={() => go(x)}>{x.replace('4 kişilik ', '')}</button>
        ))}
      </p>
    </>
  );
}
