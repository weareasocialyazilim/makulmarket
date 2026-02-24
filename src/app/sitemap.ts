import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://www.makulmarket.com';
  const now = new Date();

  return [
    { url: `${base}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${base}/tarifler`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/planlayici`, lastModified: now, changeFrequency: 'daily', priority: 0.85 },
    { url: `${base}/profil`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/gizlilik-politikasi`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${base}/uyelik-sozlesmesi`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${base}/cerez-politikasi`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ];
}
