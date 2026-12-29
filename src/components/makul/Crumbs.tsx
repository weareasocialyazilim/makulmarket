import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { SITE } from '@/lib/seo';

/** Sayfanın yeri: Ana sayfa, bölüm, sayfa */
export function Crumbs({ parent, name, path }: { parent: { href: string; name: string }; name: string; path: string }) {
  const steps = [{ href: '/', name: 'Ana sayfa' }, parent, { href: path, name }];
  return (
    <nav className="crumbs" aria-label="Sayfanın yeri">
      <JsonLd data={[{ '@type': 'BreadcrumbList', itemListElement: steps.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: SITE + (x.href === '/' ? '' : x.href) })) }]} />
      <ol>
        {steps.map((x, i) => <li key={x.href}>{i < 2 ? <Link href={x.href}>{x.name}</Link> : <span aria-current="page">{x.name}</span>}</li>)}
      </ol>
    </nav>
  );
}
