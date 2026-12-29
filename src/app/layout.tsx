import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/bricolage-grotesque/standard.css';
import '@fontsource-variable/figtree';
import './globals.css';
import './makul.css';
import { AccountProvider } from '@/components/makul/AccountProvider';
import { MakulProvider } from '@/components/makul/MakulProvider';
import { Shell } from '@/components/makul/Shell';
import { catalog } from '@/lib/makul';
import { themeColor } from '@/lib/sections';
import { THEME_SCRIPT } from '@/lib/theme';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.makulmarket.com'),
  applicationName: 'Makul Market',
  category: 'Shopping',
  creator: 'Makul Market',
  publisher: 'Makul Market',
  authors: [{ name: 'Makul Market' }],
  title: {
    template: '%s | Makul Market',
    default: 'Makul Market: Yemeğini planla, sepetini makul fiyata getir',
  },
  description: 'Yemeğini söyle ya da haftanı planla; alışveriş listeni çıkar, marketlerin toplamını teslimat ve minimum sepetle birlikte karşılaştır.',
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
  // Örnek fiyatlarla arama motorlarına girmeyelim; gerçek veriye geçince kendiliğinden açılır
  robots: catalog.isSample ? { index: false, follow: false } : { index: true, follow: true },
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    url: 'https://www.makulmarket.com',
    title: 'Makul Market: Yemeğini planla, sepetini makul fiyata getir',
    description: 'Yemeğini söyle ya da haftanı planla; alışveriş listeni çıkar, marketlerin toplamını teslimat ve minimum sepetle birlikte karşılaştır.',
    siteName: 'Makul Market',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Makul Market: Yemeğini planla, sepetini makul fiyata getir',
    description: 'Yemeğini söyle ya da haftanı planla; alışveriş listeni çıkar, marketlerin toplamını teslimat ve minimum sepetle birlikte karşılaştır.',
  },
  // Ana Ekrana eklenince uygulama gibi açılır
  appleWebApp: { capable: true, title: 'Makul Market', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: '/icon.png' }],
    apple: [{ url: '/apple-icon.png' }],
  },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: themeColor() };

// Sitenin önceki sürümünün bıraktığı service worker ve önbellekleri temizler
const CLEAR_LEGACY_CACHE = `addEventListener('load',function(){
if('serviceWorker'in navigator)navigator.serviceWorker.getRegistrations().then(function(r){r.forEach(function(x){x.unregister()})}).catch(function(){});
if('caches'in window)caches.keys().then(function(k){k.forEach(function(x){caches.delete(x)})}).catch(function(){})})`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: `${THEME_SCRIPT};${CLEAR_LEGACY_CACHE}` }} />
        <MakulProvider>
          <AccountProvider>
            <Shell>{children}</Shell>
          </AccountProvider>
        </MakulProvider>
      </body>
    </html>
  );
}
