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
  // Bütün ürünler yalnızca sunucuda okunur, bu yüzden sunucu paketine açıkça eklenir
  outputFileTracingIncludes: { '/api/products': ['./src/generated/shelf.json'], '/urun/[id]': ['./src/generated/shelf.json'] },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  // Eski adresler yeni karşılıklarına gider.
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
      // Sürüm klasör adında olduğu için bir kez iner, sonra tarayıcıda kalır
      { source: '/okuyucu/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
  },
};

export default nextConfig;
