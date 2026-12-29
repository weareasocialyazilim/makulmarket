import { tl, tlRound } from '@/lib/makul';

/** Büyük yazılan fiyat: binlik noktası ayrık, kuruş ve TL küçük. Ekran okuyucu tutarı tek parça okur */
export function Money({ value, round }: { value: number; round?: boolean }) {
  const text = (round ? tlRound : tl)(value);
  const [whole, kurus] = text.replace('\u00a0TL', '').split(',');
  return (
    <span className="money">
      <span className="vh">{text}</span>
      <span aria-hidden="true">
        {whole.split('.').map((x, i) => <span key={i}>{i > 0 && <i>.</i>}{x}</span>)}
        <small>{kurus && kurus !== '00' && `,${kurus}`}{'\u00a0'}TL</small>
      </span>
    </span>
  );
}
