import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Makul Market',
    short_name: 'Makul',
    description: 'Yemeğini planla, sepetini makul fiyata getir.',
    id: '/',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#c5351d',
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
    ],
    shortcuts: [
      { name: 'Yemek söyle', url: '/yemek' },
      { name: 'Haftalık plan', url: '/plan' },
      { name: 'Alışveriş', url: '/alisveris' },
    ],
  };
}
