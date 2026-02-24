// src/components/app/MobileShareButton.tsx

import { Share2, Smartphone, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MobileDeepLinker, ProductItem } from '@/lib/mobile-deep-links';
import { useState } from 'react';

interface MobileShareButtonProps {
  market: string;
  marketId: string;
  items: ProductItem[];
  totalCost: number;
  savings: number;
}

export default function MobileShareButton({
  market,
  marketId,
  items,
  totalCost,
  savings
}: MobileShareButtonProps) {
  const [copied, setCopied] = useState(false);

  // Mobil yönlendirme
  const handleDirectOpen = () => {
    MobileDeepLinker.redirectToMarket(marketId, items);
  };

  // Paylaşım
  const handleShare = async () => {
    const shareData = MobileDeepLinker.getShareData(marketId, items, totalCost, savings);

    // Web Share API (mobil)
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareData.title,
          text: shareData.text,
          url: shareData.url
        });
      } catch (error) {
        // Kullanıcı iptal etti veya hata
        if ((error as Error).name !== 'AbortError') {
          copyToClipboard(shareData.url);
        }
      }
    } else {
      // Masaüstü - clipboard'a kopyala
      copyToClipboard(shareData.url);
    }
  };

  // Link kopyalama
  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Kopyalama hatası:', error);
    }
  };

  const isMobile = MobileDeepLinker.isMobile();

  return (
    <div className="flex gap-2">
      {/* Mobil Uygulamada Aç / Doğrudan Git */}
      {isMobile && (
        <Button
          onClick={handleDirectOpen}
          className="flex-1 font-black bg-primary hover:bg-primary/90"
        >
          <Smartphone className="w-4 h-4 mr-2" />
          {isMobile ? 'Mobil Uygulamada Aç' : 'Markete Git'}
        </Button>
      )}

      {/* Paylaş Butonu */}
      <Button
        variant="outline"
        onClick={handleShare}
        className="font-black"
      >
        {copied ? (
          <>
            <ExternalLink className="w-4 h-4 mr-2" />
            Kopyalandı!
          </>
        ) : (
          <>
            <Share2 className="w-4 h-4 mr-2" />
            {isMobile ? 'Paylaş' : 'Linki Kopyala'}
          </>
        )}
      </Button>
    </div>
  );
}
