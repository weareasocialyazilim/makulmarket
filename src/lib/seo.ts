import type { Metadata } from 'next';
import { catalog } from '@/lib/makul';

export const SITE = 'https://www.makulmarket.com';

/** Kişinin kendi sepeti ve hesabı: gerçek veriyle de aramalara girmez */
export const PERSONAL: Metadata['robots'] = { index: false, follow: !catalog.isSample };

/** Yemek, derleme ve menü sayfalarının başlık bilgisi */
export const pageMeta = (path: string, title: string, description: string): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: { type: 'website', locale: 'tr_TR', siteName: 'Makul Market', url: path, title, description, images: ['/opengraph-image.png'] },
});
