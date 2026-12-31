import Link from 'next/link';
import { recipes } from '@/lib/makul';
import { menus } from '@/lib/makul/pages';

/** Hazır menüler: adı ve ilk yemekleriyle, yana kaydırılan kartlar */
export function MenuCards() {
  return (
    <section>
      <h2>Hazır menüler</h2>
      <ul className="menus">
        {menus.map((m) => {
          const names = m.days.flat().map((id) => recipes[id].name);
          return (
            <li key={m.slug}>
              <Link href={`/menu/${m.slug}`}>
                <b>{m.title}</b>
                <span>{names.slice(0, 3).join(', ')} ve {names.length - 3} yemek daha</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
