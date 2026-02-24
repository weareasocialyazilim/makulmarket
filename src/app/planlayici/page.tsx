import type { Metadata } from 'next';
import PlannerView from '@/components/app/PlannerView';

export const metadata: Metadata = {
  title: 'Planlayıcı',
  description: 'Yemek planını yaz, Qwen ile otomatik malzeme listesi oluştur, scraper verileriyle uygun ürünleri sepete ekle.',
};

export default function PlanlayiciPage() {
  return (
    <div className="animate-in fade-in duration-500">
      <PlannerView />
    </div>
  );
}

