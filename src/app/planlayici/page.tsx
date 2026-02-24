import type { Metadata } from 'next';
import PlannerView from '@/components/app/PlannerView';

export const metadata: Metadata = {
  title: 'Akıllı Sepet',
  description: 'Malzemeleri yaz, platform ürünleri otomatik eşleştirip sepeti hızlıca hazırlasın.',
};

export default function PlanlayiciPage() {
  return (
    <div className="animate-in fade-in duration-500">
      <PlannerView />
    </div>
  );
}
