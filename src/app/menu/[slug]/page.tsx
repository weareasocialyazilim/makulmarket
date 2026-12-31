import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { Crumbs } from '@/components/makul/Crumbs';
import { MenuView } from '@/components/makul/DishActions';
import { menus } from '@/lib/makul/pages';
import { themeColor } from '@/lib/sections';
import { pageMeta } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => {
  const { slug } = await params;
  return menus.find((m) => m.slug === slug);
};

export const dynamicParams = false;
export const viewport: Viewport = { themeColor: themeColor('marul') };
export const generateStaticParams = () => menus.map(({ slug }) => ({ slug }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  const m = await find(props);
  return m ? pageMeta(`/menu/${m.slug}`, m.title, m.intro) : {};
}

export default async function Page(props: Props) {
  const m = await find(props);
  if (!m) notFound();
  return <MenuView menu={m} crumbs={<Crumbs parent={{ href: '/plan', name: 'Plan' }} name={m.title} path={`/menu/${m.slug}`} />} />;
}
