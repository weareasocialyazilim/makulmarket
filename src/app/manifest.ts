import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Makul Market',
    short_name: 'Makul',
    description: 'Market fiyatlarını kıyasla, en uygun sepeti oluştur.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f3f7f4',
    theme_color: '#79b690',
    lang: 'tr',
    categories: ['shopping', 'food', 'lifestyle'],
    icons: [
      {
        src: '/icon.png',
        sizes: '1024x1024',
        type: 'image/png',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
    shortcuts: [
      {
        name: 'Market',
        short_name: 'Market',
        url: '/',
      },
      {
        name: 'Akıllı Sepet',
        short_name: 'Sepet',
        url: '/planlayici',
      },
      {
        name: 'Tarifler',
        short_name: 'Tarif',
        url: '/tarifler',
      },
    ],
  };
}
