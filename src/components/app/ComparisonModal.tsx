"use client";

import { useKilerContext } from '@/context/KilerContext';
import { useCartOptimization } from '@/lib/hooks';
import { X, Sparkles, Star, ArrowRight, Info, AlertTriangle, ExternalLink, Check, Network, CheckCircle2, ChevronLeft, MapPin, Home, Briefcase, CreditCard, Repeat } from 'lucide-react';
import { useState } from 'react';
import Image from 'next/image';
import { getImageUrl } from '@/lib/placeholder-images';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn, formatTRY } from '@/lib/utils';
import type { Market, CartItem, UserAddress, Product } from '@/lib/types';
import { AddressIcon } from '@/components/app/AddressIcon';
import { useRouter } from 'next/navigation';

export default function ComparisonModal() {
  const { isCompareOpen, closeCompare, cart, priceMatrix, user, hasPlatformAccess, pendingCheckout, setPendingCheckout, transferState, setTransferState, addOrder, addresses, selectedAddressId, findAlternatives, getMinPriceData, setSelectedProduct } = useKilerContext();
  const { comparisonResults, smartSplitOptimization } = useCartOptimization(cart, priceMatrix);
  const router = useRouter();

  const handleStartTransfer = (marketsToTransfer: Market[], checkoutTotal: number, breakdownData?: Record<string, CartItem[]>, missingItemsList: Product[] = []) => {
    if (!hasPlatformAccess) {
      setPendingCheckout(true);
      closeCompare();
      router.push('/profil');
      return;
    }

    let finalBreakdown = breakdownData;
    let calculatedCheckoutTotal = checkoutTotal;

    if (!finalBreakdown && marketsToTransfer.length === 1) {
      const targetMarketId = marketsToTransfer[0].id;
      const validItems = cart.filter(item => priceMatrix[item.product.id]?.[targetMarketId] !== undefined);
      finalBreakdown = { [targetMarketId]: validItems };
      calculatedCheckoutTotal = validItems.reduce((sum, item) => sum + priceMatrix[item.product.id][targetMarketId].price * item.quantity, 0) + marketsToTransfer[0].deliveryFee;
    }

    setTransferState({
      status: 'transferring',
      markets: marketsToTransfer,
      breakdown: finalBreakdown,
      clickedLinks: [],
      totalPrice: Number(calculatedCheckoutTotal.toFixed(2)),
      missingItemsList: missingItemsList
    });
    // Simulate transfer process
    setTimeout(() => setTransferState(prev => ({ ...prev, status: 'success' })), 2500);
  };


  const handleExternalLink = (mId: string, url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
    setTransferState(prev => ({ ...prev, clickedLinks: [...new Set([...prev.clickedLinks, mId])] }));
  };

  const finishAllTransfers = () => {
    const orderedItems: CartItem[] = [];
    Object.values(transferState.breakdown || {}).forEach(items => orderedItems.push(...items));

    addOrder({
      id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }),
      items: orderedItems,
      total: transferState.totalPrice,
      markets: transferState.markets.map(m => m.name)
    });

    // Reset states
    setTransferState({ status: 'idle', markets: [], breakdown: {}, clickedLinks: [], totalPrice: 0, missingItemsList: [] });
    closeCompare();
  };

  if (!isCompareOpen) return null;

  const renderContent = () => {
    switch (transferState.status) {
      case 'transferring':
      case 'success':
        return <CheckoutTransferStep state={transferState} onLinkClick={handleExternalLink} onFinish={finishAllTransfers} priceMatrix={priceMatrix} findAlternatives={findAlternatives} getMinPriceData={getMinPriceData} setSelectedProduct={setSelectedProduct} />;
      default:
        return <ComparisonStep results={comparisonResults} split={smartSplitOptimization} onSelect={handleStartTransfer} />;
    }
  };

  return (
    <Dialog open={isCompareOpen} onOpenChange={(open) => { if (!open) { closeCompare(); setTransferState({ status: 'idle', markets: [], breakdown: {}, clickedLinks: [], totalPrice: 0, missingItemsList: [] }); } }}>
      <DialogContent className="max-w-2xl p-0 gap-0 rounded-t-[32px] sm:rounded-[32px] overflow-hidden max-h-[90dvh] flex flex-col bg-white/92 backdrop-blur-xl border-primary/20">
        {transferState.status === 'idle' && (
          <DialogHeader className="p-6 flex-row items-center justify-between border-b border-primary/20 bg-gradient-to-r from-primary/10 to-accent/10">
            <div>
              <DialogTitle className="text-xl font-black">Senin Kararın</DialogTitle>
              <p className="text-xs font-bold text-primary mt-1 uppercase flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> Tüm senaryolar analiz edildi</p>
            </div>
          </DialogHeader>
        )}
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}

const ComparisonStep = ({ results, split, onSelect }: { results: any[], split: any, onSelect: any }) => {
  const bestDeliverableSingle = results.find((r: any) => r.canDeliver) || results[0];
  const singleBaselineTotal = Number(bestDeliverableSingle?.grandTotal || 0);
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
  <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-gradient-to-b from-background to-background/80">
    <div className="bg-primary/5 border border-primary/15 rounded-2xl p-4">
      <h3 className="text-sm font-black text-foreground mb-1">Sipariş Mantığı</h3>
      <p className="text-xs font-semibold text-muted-foreground leading-relaxed">
        Market seçtiğinizde siparişiniz <span className="text-foreground font-black">tek marketten</span> gider.
        Aşağıda her market için <span className="text-foreground font-black">ürün toplamı + kargo = genel toplam</span> kırılımını görüyorsunuz.
      </p>
      {singleBaselineTotal > 0 && (
        <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 border text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          Referans (En Uygun Tek Market): {formatTRY(singleBaselineTotal)}
        </div>
      )}
    </div>

    {split && split.savedAmount > 0 && (
      <div className="animate-in slide-in-from-bottom-5 duration-500 delay-100">
        <h3 className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-3 px-1">Maksimum Tasarruf Önerisi</h3>
        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          <div className="relative overflow-hidden">

            <div className="flex items-center gap-4 mb-4">
              <div className="flex -space-x-2">
                {split.markets.map((m: Market) => (
                  <div key={m.id} style={{ backgroundColor: m.color }} className={cn('w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-lg shadow-md border-2 border-card')}>{m.logo}</div>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-primary font-black text-sm uppercase tracking-wider"><Sparkles className="w-4 h-4" /> Parçalı Sepet</div>
                <h3 className="text-lg font-black text-foreground tracking-tight">Tek Markete Göre Daha Ucuz</h3>
              </div>
              <div className="ml-auto bg-green-100 text-green-700 font-black text-sm px-3 py-1.5 rounded-xl border border-green-200 shadow-sm">Kâr: {formatTRY(split.savedAmount)}</div>
            </div>

            <p className="text-sm text-secondary-foreground font-medium mb-4 relative z-10 pr-4">Sepet ürünlerini marketlere dağıtarak toplam maliyeti düşürdük.</p>
            <div className="mb-5 rounded-xl border border-primary/20 bg-primary/5 p-3">
              <p className="text-xs font-bold text-foreground">
                Tek market referansına göre avantaj: <span className="text-primary font-black">{formatTRY(Number(split.savedAmount || 0))}</span>
              </p>
            </div>

            <div className="flex items-center justify-between mt-2 relative z-10">
              <div>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-0.5">Toplam Ödenecek</p>
                <p className="text-3xl font-black text-primary leading-none">{formatTRY(Number(split.grandTotal))}</p>
              </div>
              <Button onClick={() => onSelect(split.markets, split.grandTotal, split.breakdown)} className="px-6 py-4 h-auto font-black rounded-xl shadow-lg shadow-primary/30 flex items-center gap-2">Marketlere Aktar <ArrowRight className="w-5 h-5" /></Button>
            </div>
          </div>
        </div>
      </div>
    )}
    <div className="animate-in slide-in-from-bottom-5 duration-500 delay-200 pb-safe">
      <h3 className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-3 px-1">Kendi Seçimim (Tek Market)</h3>
      <div className="mb-3 flex justify-end">
        <Button variant="outline" size="sm" className="h-8 text-xs font-bold" onClick={() => setShowAdvanced((v) => !v)}>
          {showAdvanced ? 'Detayları Gizle' : 'Detayları Göster'}
        </Button>
      </div>
      <div className="space-y-4">
        {results.map((result, index) => {
          const isWinner = index === 0 && (!split || split.savedAmount <= 0);
          const deltaToBestSingle = Number(result.grandTotal) - singleBaselineTotal;
          return (
            <div key={result.id} className={cn('bg-card rounded-2xl p-5 border-2 transition-all relative', isWinner ? 'border-primary/50 shadow-xl shadow-primary/10 scale-[1.01]' : 'border-border shadow-sm')}>
              {isWinner && <div className="absolute -top-3 right-5 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-full flex items-center gap-1 shadow-md"><Star className="w-3.5 h-3.5 fill-current" /> En Ucuz Tekil Sepet</div>}
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-start gap-3.5">
                  <div style={{ backgroundColor: result.color }} className={cn('w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-inner mt-1')}>{result.logo}</div>
                  <div>
                    <h3 style={{ color: result.textColor }} className={cn('font-black text-lg leading-tight')}>{result.name}</h3>
                    <div className="mt-1.5 flex flex-col items-start gap-1.5">
                      <span className="text-[10px] font-bold text-secondary-foreground bg-secondary px-2 py-0.5 rounded border">Kargo: {formatTRY(result.deliveryFee)}</span>
                      {result.missingItems > 0 && (
                        <div className="text-[10px] font-bold text-destructive-foreground bg-destructive/80 p-2 rounded-lg border border-destructive/20 mt-1 max-w-[180px]">
                          <div className="flex items-center gap-1 font-black uppercase mb-1"><AlertTriangle className="w-3 h-3" /> Bu Market'te Yok:</div>
                          <div className="line-clamp-2">
                            {result.missingItemsList.map((p: Product) => p.name).join(', ')}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right mt-1">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-0.5">Toplam</p>
                  <p className={cn('text-2xl font-black leading-none tracking-tight', isWinner ? 'text-primary' : 'text-foreground')}>{formatTRY(Number(result.grandTotal))}</p>
                </div>
              </div>
              {showAdvanced && (
                <>
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="rounded-xl border bg-secondary/40 px-3 py-2">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Ürün</p>
                      <p className="text-sm font-black text-foreground">{formatTRY(Number(result.productsTotal || 0))}</p>
                    </div>
                    <div className="rounded-xl border bg-secondary/40 px-3 py-2">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Kargo</p>
                      <p className="text-sm font-black text-foreground">{formatTRY(Number(result.deliveryFee || 0))}</p>
                    </div>
                    <div className="rounded-xl border bg-secondary/40 px-3 py-2">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">Genel Toplam</p>
                      <p className="text-sm font-black text-primary">{formatTRY(Number(result.grandTotal || 0))}</p>
                    </div>
                  </div>
                  {singleBaselineTotal > 0 && (
                    <div className={cn(
                      "mb-4 rounded-xl border px-3 py-2 text-xs font-bold",
                      deltaToBestSingle <= 0 ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-700"
                    )}>
                      {deltaToBestSingle <= 0
                        ? `Referans tek market ile aynı seviyede (${formatTRY(Math.abs(deltaToBestSingle))} fark).`
                        : `Referans tek markete göre ${formatTRY(deltaToBestSingle)} daha yüksek.`}
                    </div>
                  )}
                </>
              )}
              {!result.canDeliver && result.missingItems === 0 ? (
                <div className="w-full py-3 bg-secondary text-muted-foreground text-xs font-bold rounded-xl text-center border flex items-center justify-center gap-1"><Info className="w-4 h-4" /> Min. Tutar: {formatTRY(Number(result.minOrder))}</div>
              ) : !result.canDeliver && result.missingItems > 0 ? (
                <div className="w-full py-3 bg-destructive/10 text-destructive text-xs font-bold rounded-xl text-center border border-destructive/20 flex items-center justify-center gap-1"><AlertTriangle className="w-4 h-4" /> Hem eksik ürün var hem min. tutar yetersiz</div>
              ) : (
                <Button onClick={() => onSelect([result], result.grandTotal, undefined, result.missingItemsList)} className={cn('w-full py-3.5 h-auto rounded-xl font-black text-sm flex items-center justify-center gap-2', isWinner ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'bg-foreground text-background')}>Market'e Aktar <ArrowRight className="w-4 h-4" /></Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  </div>
  );
};

const CheckoutTransferStep = ({ state, onLinkClick, onFinish, priceMatrix, findAlternatives, getMinPriceData, setSelectedProduct }: any) => {
  if (state.status === 'transferring') {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[50vh] p-8 text-center bg-card relative overflow-hidden flex-1 pb-safe">
        <div className="absolute top-0 inset-x-0 h-1 bg-primary/10 overflow-hidden"><div className="h-full bg-primary w-1/2 animate-[ping-pong_1s_ease-in-out_infinite]"></div></div>
        <div className="animate-in zoom-in duration-500 flex flex-col items-center">
          <div className="relative w-24 h-24 mb-6"><div className="absolute inset-0 border-4 border-primary/10 rounded-full animate-spin border-t-primary"></div><div className="absolute inset-0 flex items-center justify-center"><Network className="w-8 h-8 text-primary animate-pulse" /></div></div>
          <h3 className="text-2xl font-black text-foreground">Güvenli Bağlantı Kuruluyor</h3><p className="text-muted-foreground font-medium mt-2 max-w-xs">Sepetiniz senkronize ediliyor...</p>
        </div>
      </div>
    );
  }

  // Success state
  return (
    <div className="flex-1 flex flex-col bg-card">
      <div className="p-6 text-center border-b">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner border-4 border-white"><CheckCircle2 className="w-8 h-8 text-green-500" /></div>
        <h3 className="text-2xl font-black text-foreground mb-1">Alışveriş Listeleriniz Hazır!</h3>
        <p className="text-muted-foreground text-sm font-medium max-w-lg mx-auto">Her market için en ucuz ürünleri listeledik. Ürünlerin üzerine tıklayarak doğrudan market sayfasında açabilirsiniz.</p>
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {state.markets.map((market: Market) => (
          <div key={market.id} className="bg-background rounded-2xl border p-4">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-base font-black text-foreground">{market.name} Listeniz</h4>
              <Button onClick={() => onLinkClick(market.id, market.url)} variant="outline" size="sm" className="h-auto py-1.5 px-3 rounded-lg font-bold flex items-center gap-1.5 text-xs">
                <ExternalLink className="w-3.5 h-3.5" /> Siteye Git
              </Button>
            </div>
            <div className="space-y-2">
              {state.breakdown && state.breakdown[market.id]?.map((item: CartItem) => {
                const productUrl = priceMatrix[item.product.id]?.[market.id]?.url || market.url;
                return (
                  <button
                    key={item.product.id}
                    onClick={() => onLinkClick(market.id, productUrl)}
                    className="w-full flex items-center gap-3 bg-card p-2 rounded-lg border hover:border-primary/50 hover:bg-primary/5 transition-all text-left group"
                  >
                    <Image src={getImageUrl(item.product.image)} alt={item.product.name} width={40} height={40} className="w-10 h-10 object-contain mix-blend-multiply bg-white rounded-md p-1 border" />
                    <div className="flex-1 overflow-hidden">
                      <p className="text-sm font-bold text-secondary-foreground leading-tight truncate group-hover:text-primary transition-colors">{item.product.name}</p>
                      <p className="text-[10px] font-medium text-muted-foreground mt-0.5">Tıklayıp sepete ekle</p>
                    </div>
                    <div className="text-sm font-black text-primary bg-primary/10 px-3 py-1 rounded-md">x {item.quantity}</div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {state.missingItemsList && state.missingItemsList.length > 0 && (
          <div className="bg-destructive/10 rounded-2xl border border-destructive/20 p-4">
            <h4 className="text-base font-black text-destructive-foreground mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> Bazı Ürünler Eklenemedi
            </h4>
            <p className="text-sm font-medium text-destructive-foreground/80 mb-3">Aşağıdaki ürünler hiçbir markette bulunamadığı için listelere eklenemedi:</p>
            <div className="space-y-2">
              {state.missingItemsList.map((missingProduct: Product, index: number) => {
                const alternatives = findAlternatives(missingProduct);
                return (
                  <div key={index} className="bg-card/50 rounded-xl border border-destructive/20 p-3">
                    <div className="flex items-center gap-3 mb-3">
                      <Image src={getImageUrl(missingProduct.image)} alt={missingProduct.name} width={32} height={32} className="w-8 h-8 object-contain mix-blend-multiply opacity-60" />
                      <p className="flex-1 text-sm font-bold text-destructive-foreground/90 leading-tight">{missingProduct.name}</p>
                    </div>

                    {alternatives.length > 0 && (
                      <div className="pl-4 border-l-2 border-primary/20">
                        <p className="text-[10px] font-black text-primary uppercase tracking-wider mb-2 flex items-center gap-1">
                          <Repeat className="w-3 h-3" /> Makul Muadiller
                        </p>
                        <div className="flex flex-col gap-2">
                          {alternatives.slice(0, 2).map((alt: Product) => {
                            const { price } = getMinPriceData(alt.id);
                            return (
                              <button
                                key={alt.id}
                                onClick={() => {
                                  setSelectedProduct(alt); // Close compare and show detail is an option, or just add to cart.
                                  // Actually, maybe we just show them so user can click to detail
                                }}
                                className="flex items-center gap-2 bg-white/50 p-1.5 rounded-lg border hover:border-primary/50 transition-all text-left"
                              >
                                <Image src={getImageUrl(alt.image)} alt={alt.name} width={24} height={24} className="w-6 h-6 object-contain" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-[10px] font-bold text-foreground truncate">{alt.name}</p>
                                  <p className="text-[9px] font-black text-primary">{formatTRY(price)}</p>
                                </div>
                                <ArrowRight className="w-3 h-3 text-muted-foreground mr-1" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="bg-muted/50 rounded-2xl border p-4">
          <div className="flex items-center gap-2 mb-2 text-muted-foreground">
            <Info className="w-4 h-4" />
            <h4 className="text-sm font-black uppercase tracking-wider text-foreground/80">Sorumluluk Beyanı</h4>
          </div>
          <p className="text-[13px] font-semibold text-foreground/75 leading-relaxed">
            Makul Market bir alışveriş asistanıdır. Market sitelerine yönlendirilen ürünlerdeki fiyat, stok ve kampanya değişimlerinden platformumuz sorumlu tutulamaz. Amacımız size en avantajlı yolu göstermektir.
          </p>
        </div>
      </div>
      <div className="p-6 border-t pb-safe">
        <Button onClick={onFinish} variant="secondary" className="w-full h-12 text-foreground/80 font-bold rounded-xl">
          Alışverişi Tamamladım & Kapat
        </Button>
      </div>
    </div>
  );
};
