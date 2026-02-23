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
import { cn } from '@/lib/utils';
import { FirebaseClientProvider } from '@/firebase';
import { WelcomeDisclaimer } from '@/components/app/WelcomeDisclaimer';

export const metadata: Metadata = {
  title: {
    template: '%s | Makul Market',
    default: 'Makul Market - Fiyatları Kıyasla, Kâr Et',
  },
  description: 'Akıllı alışveriş platformu Makul Market ile market fiyatlarını karşılaştırın, en ucuz sepeti anında oluşturun ve tasarruf edin. Yapay zeka ile size özel tarifler bulun.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={ptSans.variable}>
      <body className="font-body bg-background text-foreground selection:bg-primary/20">
        <FirebaseClientProvider>
          <KilerProvider>
            <div className="w-full max-w-5xl mx-auto bg-card shadow-2xl relative flex flex-col h-[100dvh] overflow-hidden">
              <Header />
              <main className="w-full flex-1 overflow-y-auto bg-background relative pt-2 pb-48">
                {children}
                <footer className="px-6 py-8 border-t bg-muted/5 mt-12 text-center">
                  <p className="text-[10px] font-medium text-muted-foreground/60 leading-relaxed max-w-2xl mx-auto italic">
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
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
