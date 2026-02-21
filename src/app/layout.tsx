import type { Metadata } from 'next';
import { Toaster } from "@/components/ui/toaster"
import './globals.css';
import { KilerProvider } from "@/context/KilerContext";
import Header from "@/components/app/Header";
import BottomNav from "@/components/app/BottomNav";
import CartSheet from "@/components/app/CartSheet";
import ProductDetailModal from "@/components/app/ProductDetailModal";
import RecipeDetailModal from "@/components/app/RecipeDetailModal";
import ComparisonModal from "@/components/app/ComparisonModal";

export const metadata: Metadata = {
  title: 'Kiler App',
  description: 'AI-Powered Smart Grocery Shopping',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body bg-[#f8f9fa] text-slate-900 selection:bg-primary/20">
        <KilerProvider>
          <div className="w-full max-w-5xl mx-auto bg-white shadow-2xl relative flex flex-col h-[100dvh] overflow-hidden">
            <Header />
            <main className="w-full flex-1 overflow-y-auto bg-background relative pt-2">
              {children}
            </main>
            <BottomNav />
            <CartSheet />
            <ProductDetailModal />
            <RecipeDetailModal />
            <ComparisonModal />
          </div>
        </KilerProvider>
        <Toaster />
      </body>
    </html>
  );
}
