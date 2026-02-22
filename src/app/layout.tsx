import type { Metadata } from 'next';
import { Toaster } from "@/components/ui/toaster"
import './globals.css';
import { KilerProvider } from "@/context/KilerContext";
import Header from '@/components/app/Header';
import BottomNav from '@/components/app/BottomNav';
import ProductDetailModal from '@/components/app/ProductDetailModal';
import RecipeDetailModal from '@/components/app/RecipeDetailModal';
import ComparisonModal from '@/components/app/ComparisonModal';

export const metadata: Metadata = {
  title: 'CepSepet - Fiyatları Kıyasla, Kâr Et',
  description: 'Akıllı alışveriş platformu CepSepet ile market fiyatlarını karşılaştırın, en ucuz sepeti anında oluşturun ve tasarruf edin.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
        <link rel="icon" href="/favicon.ico?favicon.7ed73651.ico" sizes="48x48" type="image/x-icon" />
      </head>
      <body className="font-body bg-background text-foreground selection:bg-primary/20">
        <KilerProvider>
          <div className="w-full max-w-5xl mx-auto bg-card shadow-2xl relative flex flex-col h-[100dvh] overflow-hidden">
            <Header />
            <main className="w-full flex-1 overflow-y-auto bg-background relative pt-2 pb-48">
              {children}
            </main>
            <BottomNav />
            <ProductDetailModal />
            <RecipeDetailModal />
            <ComparisonModal />
          </div>
          <Toaster />
        </KilerProvider>
      </body>
    </html>
  );
}
