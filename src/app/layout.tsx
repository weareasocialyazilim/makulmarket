import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/gabarito';
import './globals.css';
import './makul.css';
import { MakulProvider } from '@/components/makul/MakulProvider';
import { Shell } from '@/components/makul/Shell';
import { catalog } from '@/lib/makul';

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
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Makul Market: Yemeğini planla, sepetini makul fiyata getir',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Makul Market: Yemeğini planla, sepetini makul fiyata getir',
    description: 'Yemeğini söyle ya da haftanı planla; alışveriş listeni çıkar, marketlerin toplamını teslimat ve minimum sepetle birlikte karşılaştır.',
    images: ['/twitter-image'],
  },
  // Ana Ekrana eklenince uygulama gibi açılır
  appleWebApp: { capable: true, title: 'Makul Market', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: '/icon.png' }, { url: '/brand-logo.png' }],
    apple: [{ url: '/apple-icon.png' }],
  },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: [
  { media: '(prefers-color-scheme: light)', color: '#f5f1f8' },
  { media: '(prefers-color-scheme: dark)', color: '#110817' },
] };

// Sitenin önceki sürümünün bıraktığı service worker ve önbellekleri temizler
const CLEAR_LEGACY_CACHE = `addEventListener('load',function(){
if('serviceWorker'in navigator)navigator.serviceWorker.getRegistrations().then(function(r){r.forEach(function(x){x.unregister()})}).catch(function(){});
if('caches'in window)caches.keys().then(function(k){k.forEach(function(x){caches.delete(x)})}).catch(function(){})})`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body>
        <script dangerouslySetInnerHTML={{ __html: CLEAR_LEGACY_CACHE }} />
        <MakulProvider>
          <Shell>{children}</Shell>
        </MakulProvider>
      </body>
    </html>
  );
}
