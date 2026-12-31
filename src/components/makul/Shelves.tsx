'use client';

import Link from 'next/link';
import { CATEGORIES } from '@/lib/makul';
import { pictureOfCategory } from '@/lib/makul/pictures';
import { CategoryIcons } from './icons';
import { useMakul } from './MakulProvider';

/** Ana sayfadan reyona tek dokunuşla geçiş */
export function Shelves() {
  const { update } = useMakul();
  return (
    <section>
      <div className="head"><h2>Reyonlar</h2><Link className="t" href="/alisveris" onClick={() => update({ category: 'hepsi' })}>Hepsi</Link></div>
      <ul className="aisles">
        {CATEGORIES.map(([id, name]) => {
          const src = pictureOfCategory(id);
          const Icon = CategoryIcons[id];
          return (
            <li key={id}>
              <Link href="/alisveris" onClick={() => update({ category: id })}>
                <span className="pic" aria-hidden="true">{src ? <img src={src} alt="" width={400} height={400} loading="lazy" decoding="async" /> : <Icon />}</span>
                {name}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
