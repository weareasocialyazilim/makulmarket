import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  // Eski adresler yeni karşılıklarına gider. Eski sayfaların kodu src/app/_eski altında duruyor
  async redirects() {
    return [
      ['/profile', '/profil'],
      ['/recipes', '/yemek'],
      ['/tarifler', '/yemek'],
      ['/planlayici', '/plan'],
      ['/basket', '/sepet'],
      ['/fiyatlari/:path*', '/alisveris'],
      ['/product/:path*', '/alisveris'],
    ].map(([source, destination]) => ({ source, destination, permanent: false }));
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
        ],
      },
    ];
  },
};

export default nextConfig;
