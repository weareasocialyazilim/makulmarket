import type { Metadata } from 'next';
import PlannerView from '@/components/app/PlannerView';

export const metadata: Metadata = {
  title: 'Akıllı Sepet',
  description: 'Akıllı Sepet ile malzemeleri yazın, ürünleri otomatik eşleştirip miktar bazlı sepetinizi hızlıca oluşturun.',
  alternates: {
    canonical: '/planlayici',
  },
  openGraph: {
    url: 'https://www.makulmarket.com/planlayici',
    title: 'Akıllı Sepet | Makul Market',
    description: 'Malzemeleri yazın, ürün eşleşmelerini görün ve sepetinizi otomatik hazırlayın.',
    images: ['/opengraph-image'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Akıllı Sepet | Makul Market',
    description: 'Malzemeleri yazın, ürün eşleşmelerini görün ve sepetinizi otomatik hazırlayın.',
    images: ['/twitter-image'],
  },
};

export default function PlanlayiciPage() {
  return (
    <div className="animate-in fade-in duration-500">
      <PlannerView />
    </div>
  );
}
