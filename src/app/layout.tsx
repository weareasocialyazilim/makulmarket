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
  title: {
    template: '%s | Makul Market',
    default: 'Makul Market - Fiyatları Kıyasla, Kâr Et',
  },
  description: 'Akıllı alışveriş platformu Makul Market ile market fiyatlarını karşılaştırın, en ucuz sepeti anında oluşturun ve tasarruf edin. Yapay zeka ile size özel tarifler bulun.',
  keywords: [
    'market fiyat karşılaştırma',
    'en ucuz market',
    'online market fiyatları',
    'alışveriş sepeti karşılaştırma',
    'yapay zeka tarif',
    'makul market',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    url: 'https://www.makulmarket.com',
    title: 'Makul Market - Fiyatları Kıyasla, Kâr Et',
    description: 'Market fiyatlarını karşılaştır, en uygun sepeti oluştur, yapay zeka ile tarif üret.',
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
    description: 'Market fiyatlarını karşılaştır, en uygun sepeti oluştur, yapay zeka ile tarif üret.',
    images: ['/twitter-image'],
  },
  icons: {
    icon: [{ url: '/favicon.ico' }, { url: '/brand-logo.png' }],
    apple: [{ url: '/brand-logo.png' }],
  },
  manifest: '/manifest.webmanifest',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={ptSans.variable}>
      <body className="font-body bg-background text-foreground selection:bg-primary/20">
        <KilerProvider>
          <div className="w-full max-w-5xl mx-auto bg-card shadow-2xl relative flex flex-col h-[100dvh] overflow-hidden">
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
