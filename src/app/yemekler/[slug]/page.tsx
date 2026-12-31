import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { AllergenNotice } from '@/components/makul/Allergens';
import { Crumbs } from '@/components/makul/Crumbs';
import { Page as Frame } from '@/components/makul/Page';
import { PageLinks } from '@/components/makul/PageLinks';
import { RecipeRows } from '@/components/makul/RecipeRows';
import { engine } from '@/lib/makul';
import { collections, dishesOf } from '@/lib/makul/pages';
import { themeColor } from '@/lib/sections';
import { pageMeta } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => {
  const { slug } = await params;
  return collections.find((c) => c.slug === slug);
};

export const dynamicParams = false;
export const viewport: Viewport = { themeColor: themeColor('lacivert') };
export const generateStaticParams = () => collections.map(({ slug }) => ({ slug }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  const c = await find(props);
  return c ? pageMeta(`/yemekler/${c.slug}`, c.title, c.intro) : {};
}

export default async function Page(props: Props) {
  const c = await find(props);
  if (!c) notFound();
  return (
    <Frame
      zone={
        <>
          <Crumbs parent={{ href: '/yemek', name: 'Yemek' }} name={c.title} path={`/yemekler/${c.slug}`} />
          <h1 className="prod">{c.title}</h1>
          <p>{c.intro}</p>
        </>
      }
    >
      <RecipeRows list={dishesOf(engine, c)} />
      <AllergenNotice />
      <PageLinks title="Konuya göre yemekler" list={collections.filter((x) => x !== c).map((x) => ({ href: `/yemekler/${x.slug}`, name: x.title }))} />
    </Frame>
  );
}
