'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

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

const PROBLEMS: Record<string, string> = {
  'not-allowed': 'Mikrofon izni kapalı. Tarayıcı ayarından açabilir ya da yazabilirsin.',
  'service-not-allowed': 'Bu tarayıcıda sesle yazma kapalı, yazarak devam et.',
  'audio-capture': 'Mikrofon bulunamadı, yazarak devam et.',
  'language-not-supported': 'Bu tarayıcı Türkçe konuşmayı yazıya çeviremiyor, yazarak devam et.',
  network: 'Sesi yazıya çeviren hizmete ulaşılamadı. Bağlantını kontrol et ya da yaz.',
};

/**
 * Konuşmayı yazıya tarayıcı çevirir. `long`: kısa duraklamalarda dinlemeyi yeniden başlatır, uzun liste söylenebilsin.
 * `onText` konuşurken, `onDone` bitince çağrılır; her duraklama ayrı satırdır.
 */
export function useSpeech({ long, onText, onDone, onProblem }: { long?: boolean; onText: (text: string) => void; onDone: (text: string) => void; onProblem: (message: string) => void }) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [listening, setListening] = useState(false);
  const active = useRef<{ r: Recognition | null; stopped: boolean } | null>(null);
  const calls = useRef({ onText, onDone, onProblem });
  useEffect(() => {
    calls.current = { onText, onDone, onProblem };
  });
  useEffect(() => setSupported(Boolean(speechApi())), []);
  useEffect(() => () => {
    const a = active.current;
    active.current = null;
    a?.r?.abort();
  }, []);

  const toggle = useCallback(() => {
    if (active.current) {
      active.current.stopped = true;
      active.current.r?.stop();
      return;
    }
    const Api = speechApi();
    if (!Api) return;
    const me: { r: Recognition | null; stopped: boolean } = { r: null, stopped: false };
    active.current = me;
    const parts: string[] = [];
    const finish = (problem?: string) => {
      if (active.current !== me) return;
      active.current = null;
      setListening(false);
      if (problem) calls.current.onProblem(problem);
      if (parts.length) calls.current.onDone(parts.join('\n'));
    };
    const session = () => {
      const r = new Api();
      let heard = '';
      let problem: string | undefined;
      me.r = r;
      r.lang = 'tr-TR';
      r.interimResults = true;
      r.onresult = (e) => {
        if (active.current !== me) return;
        heard = Array.from(e.results, (x) => x[0].transcript.trim()).join(' ').trim();
        calls.current.onText([...parts, heard].join('\n'));
      };
      r.onerror = (e) => {
        if (e.error === 'aborted') return;
        // Söylenecek bir şey kalmayınca gelen sessizlik hata değildir
        if (e.error === 'no-speech') problem = parts.length || heard ? undefined : 'Seni duyamadık. Tekrar dene ya da yaz.';
        else problem = PROBLEMS[e.error] ?? 'Sesle yazma çalışmadı, yazarak devam et.';
      };
      r.onend = () => {
        if (heard) parts.push(heard);
        if (long && heard && !problem && !me.stopped && active.current === me) {
          try {
            return session();
          } catch {
            // Tarayıcı dokunmadan yeniden başlatmaya izin vermedi; söylenenler durur
          }
        }
        finish(problem);
      };
      r.start();
    };
    try {
      session();
      setListening(true);
    } catch {
      finish('Mikrofon açılamadı, yazarak devam et.');
    }
  }, [long]);

  return { supported, listening, toggle };
}
