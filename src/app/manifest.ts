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
    icons: [
      {
        src: '/brand-logo.png',
        sizes: '1024x1024',
        type: 'image/png',
      },
      {
        src: '/brand-logo.png',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: '/favicon.ico',
        sizes: '48x48',
        type: 'image/x-icon',
      },
    ],
  };
}
