import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { AllergenNotice } from '@/components/makul/Allergens';
import { Crumbs } from '@/components/makul/Crumbs';
import { DishCost, DishWarnings, IngredientWarning, OpenDish } from '@/components/makul/DishActions';
import { NutritionLine } from '@/components/makul/NutritionLine';
import { Page as Frame } from '@/components/makul/Page';
import { RecipeRows } from '@/components/makul/RecipeRows';
import { catalog, engine, formatAmount, recipes, swapTable } from '@/lib/makul';
import { nutritionPerPerson } from '@/lib/makul/nutrition';
import { mealOf, recipeBySlug, relatedTo } from '@/lib/makul/pages';
import { themeColor } from '@/lib/sections';
import { SITE, pageMeta } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const viewport: Viewport = { themeColor: themeColor('lacivert') };
export const generateStaticParams = () => Object.values(recipes).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = recipeBySlug((await params).slug);
  if (!r) return {};
  const n = nutritionPerPerson(engine, mealOf(r.id));
  return pageMeta(
    `/yemek/${r.slug}`,
    `${r.name} tarifi: malzemeler ve kalori`,
    `${r.name} için 4 kişilik malzeme listesi, yapılışı ve kişi başı yaklaşık ${n.kcal} kcal, ${n.protein} g protein.`,
  );
}

export default async function Page({ params }: Props) {
  const r = recipeBySlug((await params).slug);
  if (!r) notFound();
  const n = nutritionPerPerson(engine, mealOf(r.id));
  const rows = engine.ingredientsOf(mealOf(r.id));
  const swaps = rows.filter((i) => swapTable[i.product]);
  const nameOf = (p: string) => catalog.products[p].name;
  const path = `/yemek/${r.slug}`;
  return (
    <Frame
      zone={
        <>
          <Crumbs parent={{ href: '/yemek', name: 'Yemek' }} name={r.name} path={path} />
          <h1>{r.name}</h1>
          <div className="big kcal">{n.kcal}<small>kcal</small></div>
          <p>Kişi başı yaklaşık değer, {n.protein} g protein. {rows.length} malzeme, {r.steps.length} adım.</p>
          <DishCost id={r.id} />
        </>
      }
      side={<><DishWarnings ids={[r.id]} /><div className="row dishadd"><OpenDish id={r.id} /></div></>}
    >
      {r.image && (
        <JsonLd
          data={[{
            '@type': 'Recipe', name: r.name, image: [new URL(r.image, SITE).href], url: SITE + path, inLanguage: 'tr', recipeYield: '4',
            recipeIngredient: rows.map((i) => `${formatAmount(catalog, i.product, i.amount)} ${nameOf(i.product)}`),
            recipeInstructions: r.steps.map((text) => ({ '@type': 'HowToStep', text })),
            nutrition: { '@type': 'NutritionInformation', calories: `${n.kcal} kcal`, proteinContent: `${n.protein} g`, carbohydrateContent: `${n.carbs} g`, fatContent: `${n.fat} g` },
          }]}
        />
      )}
      <section>
        <h2>Malzemeler</h2>
        <p className="sub">4 kişilik. Kişi sayısını sepete eklerken değiştirebilirsin.</p>
        <ul className="li">
          {rows.map((i) => (
            <li key={i.product}>
              <div className="nm">{nameOf(i.product)}<IngredientWarning id={i.product} /></div>
              <span className="num">{formatAmount(catalog, i.product, i.amount)}</span>
            </li>
          ))}
        </ul>
        {swaps.map((i) => <p className="sub" key={i.product}>{nameOf(i.product)} yerine {nameOf(swapTable[i.product].to).toLocaleLowerCase('tr')} kullanabilirsin.</p>)}
      </section>
      <section>
        <h2>Yapılışı</h2>
        <ol className="steps">{r.steps.map((x) => <li key={x}>{x}</li>)}</ol>
      </section>
      <section>
        <h2>Kişi başı besin değeri</h2>
        <NutritionLine value={n} />
        <p className="sub">Yaklaşık değerlerdir, çiğ malzemelerden <Link href="/nasil-calisir">USDA verisiyle</Link> hesaplanır. Marka, pişirme ve porsiyon sonucu değiştirir. Tıbbi tavsiye değildir.</p>
      </section>
      <AllergenNotice />
      <p className="sub">Alerjin varsa kullandığın ürünlerin etiketini kontrol et. <Link href="/profil#alerjen">Alerjenlerini seçersen</Link> bildiğimiz malzemelerde uyarı gösteririz.</p>
      <section>
        <h2>Benzer malzemeli yemekler</h2>
        <RecipeRows list={relatedTo(r)} />
      </section>
    </Frame>
  );
}
