import type { MetadataRoute } from 'next';
import { SEO_KEYWORDS } from '@/lib/seo-keywords';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://www.makulmarket.com';
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${base}/fiyatlari`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: `${base}/tarifler`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/planlayici`, lastModified: now, changeFrequency: 'daily', priority: 0.85 },
    { url: `${base}/profil`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/gizlilik-politikasi`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${base}/uyelik-sozlesmesi`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${base}/cerez-politikasi`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ];

  const productSeoPages: MetadataRoute.Sitemap = SEO_KEYWORDS.map((entry) => ({
    url: `${base}/fiyatlari/${entry.slug}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.8,
  }));

  return [...staticPages, ...productSeoPages];
}
