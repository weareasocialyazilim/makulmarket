import type { MetadataRoute } from 'next';

const PAGES = ['', '/yemek', '/plan', '/alisveris', '/nasil-calisir', '/gizlilik-politikasi', '/cerez-politikasi', '/uyelik-sozlesmesi'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: `https://www.makulmarket.com${path}` }));
}
