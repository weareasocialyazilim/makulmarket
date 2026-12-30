import type { MetadataRoute } from 'next';
import { catalog } from '@/lib/makul';
import { PATHS } from '@/lib/makul/pages';
import { SITE } from '@/lib/seo';
import { getShelf } from '@/lib/server/shelf';

const PAGES = ['', '/yemek', '/plan', '/alisveris', '/liste-ekle', '/nasil-calisir', '/gorseller', '/iletisim', '/marketini-ekle', '/gizlilik-politikasi', '/cerez-politikasi', '/uyelik-sozlesmesi'];

/** Örnek veriyle çalışırken boştur */
export default function sitemap(): MetadataRoute.Sitemap {
  if (catalog.isSample) return [];
  const products = getShelf().comparable().map((id) => `/urun/${id}`);
  // Bir site haritası en çok 50.000 adres alır
  return [...PAGES, ...PATHS, ...products].slice(0, 50_000).map((path) => ({ url: SITE + path }));
}
