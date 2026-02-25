import type { Metadata } from 'next';
import { Toaster } from "@/components/ui/toaster"
import './globals.css';
import { KilerProvider } from "@/context/KilerContext";
import Header from '@/components/app/Header';
import BottomNav from '@/components/app/BottomNav';
import ProductDetailModal from '@/components/app/ProductDetailModal';
import RecipeDetailModal from '@/components/app/RecipeDetailModal';
import ComparisonModal from '@/components/app/ComparisonModal';
import { ptSans } from './fonts';
import { WelcomeDisclaimer } from '@/components/app/WelcomeDisclaimer';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.makulmarket.com'),
  applicationName: 'Makul Market',
  category: 'Shopping',
  creator: 'Makul Market',
  publisher: 'Makul Market',
  authors: [{ name: 'Makul Market' }],
  title: {
    template: '%s | Makul Market',
    default: 'Makul Market - Fiyatları Kıyasla, Kâr Et',
  },
  description: 'Makul Market ile market fiyatlarını karşılaştırın, akıllı sepet oluşturun, tarif ve malzeme bazlı arama yapın. Türkiye odaklı fiyat karşılaştırma ve alışveriş optimizasyon platformu.',
  keywords: [
    'market fiyat karşılaştırma',
    'market fiyatları',
    'en ucuz market',
    'en ucuz sepet',
    'online market fiyatları',
    'alışveriş sepeti karşılaştırma',
    'akıllı sepet',
    'tarif malzeme arama',
    'türkiye market karşılaştırma',
    'makulmarket',
    'makul market',
  ],
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    url: 'https://www.makulmarket.com',
    title: 'Makul Market - Fiyatları Kıyasla, Kâr Et',
    description: 'Market fiyatlarını karşılaştır, en uygun sepeti oluştur, tarif ve malzeme aramasını tek platformda yönet.',
    siteName: 'Makul Market',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Makul Market - Fiyatları Kıyasla, Kâr Et',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Makul Market - Fiyatları Kıyasla, Kâr Et',
    description: 'Market fiyatlarını karşılaştır, en uygun sepeti oluştur, tarif ve malzeme aramasını tek platformda yönet.',
    images: ['/twitter-image'],
  },
  icons: {
    icon: [{ url: '/icon.png' }, { url: '/brand-logo.png' }],
    apple: [{ url: '/apple-icon.png' }],
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={ptSans.variable}>
      <head>
        <meta name="theme-color" content="#8EB69B" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Temporary stabilization: clear legacy service workers/caches
              // to prevent mixed old/new UI shells after frequent deploys.
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', async () => {
                  try {
                    const regs = await navigator.serviceWorker.getRegistrations();
                    await Promise.all(regs.map((r) => r.unregister()));
                  } catch (_) {}
                });
              }
              if ('caches' in window) {
                window.addEventListener('load', async () => {
                  try {
                    const keys = await caches.keys();
                    await Promise.all(keys.map((k) => caches.delete(k)));
                  } catch (_) {}
                });
              }
            `,
          }}
        />
      </head>
      <body className="font-body bg-background text-foreground selection:bg-primary/20">
        <script
          type="application/ld+json"
          // Makul Market site identity + site search structured data
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Organization',
                  name: 'Makul Market',
                  url: 'https://www.makulmarket.com',
                  logo: 'https://www.makulmarket.com/brand-logo.png',
                },
                {
                  '@type': 'WebSite',
                  name: 'Makul Market',
                  url: 'https://www.makulmarket.com',
                  inLanguage: 'tr-TR',
                  potentialAction: {
                    '@type': 'SearchAction',
                    target: 'https://www.makulmarket.com/?q={search_term_string}',
                    'query-input': 'required name=search_term_string',
                  },
                },
              ],
            }),
          }}
        />
        <KilerProvider>
          <div className="w-full max-w-5xl mx-auto mm-app-bg shadow-2xl relative flex flex-col h-[100dvh] overflow-hidden border-x border-border/40">
            <Header />
            <main className="w-full flex-1 overflow-y-auto bg-background relative pt-2 pb-28 sm:pb-32 md:pb-16">
              {children}
              <footer className="px-6 py-8 border-t bg-muted/10 mt-12 text-center">
                <p className="text-sm sm:text-[15px] font-semibold text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                  Bilgilendirme: Makul Market bağımsız bir fiyat analiz platformudur. Market fiyatları anlık değişebilir. Satın alma öncesi fiyatları ilgili marketin kendi platformunda teyit etmenizi öneririz.
                </p>
              </footer>
            </main>
            <BottomNav />
            <ProductDetailModal />
            <RecipeDetailModal />
            <ComparisonModal />
            <WelcomeDisclaimer />
          </div>
          <Toaster />
        </KilerProvider>
      </body>
    </html>
  );
}
