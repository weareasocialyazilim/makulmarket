import type { Metadata } from 'next';
import Link from 'next/link';
import { SEO_KEYWORDS } from '@/lib/seo-keywords';

export const metadata: Metadata = {
  title: 'Ürün Fiyatları',
  description:
    'Makul Market ürün fiyat sayfaları: marketler arası karşılaştırma için popüler ürünlerde en güncel fiyat arama bağlantıları.',
  alternates: {
    canonical: '/fiyatlari',
  },
};

export default function FiyatlariIndexPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="rounded-3xl border bg-card p-5 sm:p-7 shadow-sm">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Ürün Fiyatları</h1>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground">
          Popüler ürünler için fiyat karşılaştırma sayfalarına buradan erişebilirsiniz.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {SEO_KEYWORDS.map((entry) => (
          <Link
            key={entry.slug}
            href={`/fiyatlari/${entry.slug}`}
            className="rounded-2xl border bg-card p-4 shadow-sm hover:border-primary/40 hover:shadow-md transition-all"
          >
            <p className="text-sm font-black text-foreground leading-snug">{entry.title}</p>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{entry.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

