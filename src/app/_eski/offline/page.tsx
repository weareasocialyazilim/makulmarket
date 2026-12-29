"use client";

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { WifiOff, RefreshCw, Home, ShoppingBag } from 'lucide-react';

export default function OfflinePage() {
  useEffect(() => {
    // Reconnect when online
    const handleOnline = () => {
      window.location.reload();
    };

    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-sm">
        {/* Icon */}
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
          <WifiOff className="w-12 h-12 text-muted-foreground" />
        </div>

        {/* Title */}
        <h1 className="text-2xl font-black text-foreground mb-3">
          Bağlantı Kesildi
        </h1>

        {/* Description */}
        <p className="text-muted-foreground mb-8 leading-relaxed">
          İnternet bağlantınızı kontrol edin ve tekrar deneyin.
          Bağlandığınızda sayfa otomatik yenilenecek.
        </p>

        {/* Actions */}
        <div className="space-y-3">
          <Button
            onClick={handleRetry}
            className="w-full rounded-xl font-black bg-primary hover:bg-primary/90"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Tekrar Dene
          </Button>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => window.location.href = '/'}
              className="flex-1 rounded-xl font-bold border-primary/20"
            >
              <Home className="w-4 h-4 mr-2" />
              Ana Sayfa
            </Button>
            <Button
              variant="outline"
              onClick={() => window.history.back()}
              className="flex-1 rounded-xl font-bold border-primary/20"
            >
              <ShoppingBag className="w-4 h-4 mr-2" />
              Geri
            </Button>
          </div>
        </div>

        {/* Cached info */}
        <p className="text-xs text-muted-foreground mt-8">
          Önceden görüntülediğiniz sayfalar hâlâ erişilebilir olabilir.
        </p>
      </div>
    </div>
  );
}
