import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Makul Market',
    short_name: 'Makul',
    description: 'Sepetin hangi markette daha ucuz? Teslimat dahil karşılaştır.',
    id: '/',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#0e2b3f',
    lang: 'tr',
    categories: ['shopping', 'food', 'lifestyle'],
    icons: [
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Yemek söyle', url: '/yemek' },
      { name: 'Haftalık plan', url: '/plan' },
      { name: 'Alışveriş', url: '/alisveris' },
    ],
  };
}
