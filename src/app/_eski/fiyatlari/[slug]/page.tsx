import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SEO_KEYWORD_BY_SLUG, SEO_KEYWORDS } from '@/lib/seo-keywords';
import PriceResultsPanel from './PriceResultsPanel';

type PageProps = {
  params: { slug: string };
};

export async function generateStaticParams() {
  return SEO_KEYWORDS.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = params;
  const entry = SEO_KEYWORD_BY_SLUG.get(slug);
  if (!entry) {
    return {
      title: 'Fiyat Sayfası Bulunamadı',
      robots: { index: false, follow: false },
    };
  }

  const canonical = `/fiyatlari/${entry.slug}`;
  return {
    title: entry.title,
    description: entry.description,
    alternates: { canonical },
    openGraph: {
      title: `${entry.title} | Makul Market`,
      description: entry.description,
      url: canonical,
      type: 'article',
      locale: 'tr_TR',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${entry.title} | Makul Market`,
      description: entry.description,
    },
  };
}

export default async function FiyatDetayPage({ params }: PageProps) {
  const { slug } = params;
  const entry = SEO_KEYWORD_BY_SLUG.get(slug);
  if (!entry) notFound();

  const related = SEO_KEYWORDS.filter((item) => item.slug !== entry.slug).slice(0, 8);
  const canonicalUrl = `https://www.makulmarket.com/fiyatlari/${entry.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Anasayfa', item: 'https://www.makulmarket.com/' },
          { '@type': 'ListItem', position: 2, name: 'Ürün Fiyatları', item: 'https://www.makulmarket.com/fiyatlari' },
          { '@type': 'ListItem', position: 3, name: entry.title, item: canonicalUrl },
        ],
      },
      {
        '@type': 'CollectionPage',
        name: `${entry.title} | Makul Market`,
        url: canonicalUrl,
        inLanguage: 'tr-TR',
        about: entry.query,
        description: entry.description,
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: `${entry.query} fiyatları nasıl karşılaştırılır?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${entry.query} için farklı marketlerdeki fiyatları tek listede kıyaslayarak en uygun seçeneği bulabilirsiniz.`,
            },
          },
          {
            '@type': 'Question',
            name: 'Fiyatlar neden değişebilir?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Market fiyatları kampanya, stok ve bölgesel koşullara göre gün içinde değişebilir.',
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="rounded-3xl border bg-card p-5 sm:p-8 shadow-sm">
        <p className="inline-flex rounded-full border px-3 py-1 text-[11px] font-black uppercase tracking-wider text-primary">
          Fiyat Rehberi
        </p>
        <h1 className="mt-3 text-2xl sm:text-4xl font-black tracking-tight">{entry.title}</h1>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-3xl">{entry.description}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/" className="rounded-xl bg-primary text-primary-foreground px-4 py-2 text-sm font-black">
            Markette Ara
          </Link>
          <Link href="/planlayici" className="rounded-xl border px-4 py-2 text-sm font-black">
            Akıllı Sepete Git
          </Link>
          <Link href="/fiyatlari" className="rounded-xl border px-4 py-2 text-sm font-black">
            Tüm Fiyat Sayfaları
          </Link>
        </div>
      </section>

      <PriceResultsPanel query={entry.query} />

      <section className="mt-5 rounded-3xl border bg-card p-5 sm:p-7 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black">Nasıl Kullanılır?</h2>
        <ol className="mt-3 space-y-2 text-sm text-secondary-foreground list-decimal pl-5">
          <li>
            Arama alanına <span className="font-black">{entry.query}</span> veya benzer ürün adını yazın.
          </li>
          <li>Ürünleri fiyatına göre karşılaştırın ve birim fiyat bilgisine bakın.</li>
          <li>En uygun ürünleri sepetinize ekleyerek toplam maliyeti düşürün.</li>
        </ol>
      </section>

      <section className="mt-5 rounded-3xl border bg-card p-5 sm:p-7 shadow-sm">
        <h2 className="text-lg sm:text-xl font-black">İlgili Fiyat Sayfaları</h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {related.map((item) => (
            <Link
              key={item.slug}
              href={`/fiyatlari/${item.slug}`}
              className="rounded-xl border px-3 py-2 text-sm font-bold hover:border-primary/40 hover:text-primary transition-colors"
            >
              {item.title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
