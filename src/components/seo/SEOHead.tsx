// src/components/seo/SEOHead.tsx
/**
 * Dinamik SEO Bileşeni
 * Otomatik meta etiketleri oluşturur
 */

"use client";

import { MetaTags, MetaGenerator } from '@/lib/seo/meta-generator';

interface SEOHeadProps {
  meta: MetaTags;
  type?: 'website' | 'product' | 'basket' | 'article';
  productData?: {
    name: string;
    description?: string;
    minPrice: number;
    maxPrice: number;
  };
}

export default function SEOHead({ meta, type = 'website', productData }: SEOHeadProps) {
  // Generate structured data based on type
  const structuredData = type === 'product' && productData
    ? MetaGenerator.generateStructuredData('product', productData)
    : MetaGenerator.generateStructuredData(type);

  return (
    <>
      {/* Primary Meta Tags */}
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <meta name="keywords" content={meta.keywords.join(', ')} />
      <meta name="author" content="Makul Market" />
      <meta name="robots" content="index, follow" />
      <meta name="language" content="Turkish" />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type === 'product' ? 'product' : 'website'} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:image" content={meta.ogImage || '/og/default.jpg'} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:url" content={meta.canonical || 'https://www.makulmarket.com'} />
      <meta property="og:site_name" content="Makul Market" />
      <meta property="og:locale" content="tr_TR" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@makulmarket" />
      <meta name="twitter:creator" content="@makulmarket" />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
      <meta name="twitter:image" content={meta.ogImage || '/og/default.jpg'} />

      {/* Canonical */}
      {meta.canonical && <link rel="canonical" href={meta.canonical} />}

      {/* Alternate Links for i18n */}
      <link rel="alternate" hrefLang="tr" href={meta.canonical || 'https://www.makulmarket.com'} />

      {/* Favicon & Icons */}
      <link rel="icon" href="/favicon.ico" sizes="any" />
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />

      {/* Structured Data - JSON-LD */}
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}

      {/* Organization Schema - Always include */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(MetaGenerator.generateOrganizationSchema()) }}
      />
    </>
  );
}
