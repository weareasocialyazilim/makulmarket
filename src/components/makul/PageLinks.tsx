import Link from 'next/link';

export function PageLinks({ title, list }: { title: string; list: { href: string; name: string }[] }) {
  return (
    <section>
      <h2>{title}</h2>
      <ul className="golist">{list.map((x) => <li key={x.href}><Link href={x.href}>{x.name}</Link></li>)}</ul>
    </section>
  );
}
