import type { MetadataRoute } from 'next';
import { catalog } from '@/lib/makul';
import { SITE } from '@/lib/seo';

/** Sayfalar burada engellenmez: arama motoru `noindex` işaretini görmek için sayfayı okuyabilmeli */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    ...(!catalog.isSample && { sitemap: `${SITE}/sitemap.xml` }),
  };
}
