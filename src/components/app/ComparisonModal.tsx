"use client";

import { useKiler } from '@/context/KilerContext';
import { useCartOptimization } from '@/lib/hooks';
import { X, Sparkles, SplitSquareHorizontal, Star, ArrowRight, Info, AlertTriangle, ExternalLink, Check, Network, CheckCircle2, ChevronLeft, MapPin, Map, CreditCard } from 'lucide-react';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Market, CartItem } from '@/lib/types';

export default function ComparisonModal() {
  const { isCompareOpen, closeCompare, cart, priceMatrix, user, login, pendingCheckout, setPendingCheckout, transferState, setTransferState, addOrder } = useKiler();
  const { comparisonResults, smartSplitOptimization } = useCartOptimization(cart, priceMatrix);
  const [selectedAddress, setSelectedAddress] = useState('Ev');

  const handleStartCheckout = (marketsToTransfer: Market[], checkoutTotal: number, breakdownData?: Record<string, CartItem[]>, missingItemsList: string[] = []) => {
    if (!user) {
      setPendingCheckout(true);
      closeCompare();
      // This would ideally navigate to the profile tab
      // For now, we rely on the context change to trigger UI updates.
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
      status: 'checkout_address', 
      markets: marketsToTransfer, 
      breakdown: finalBreakdown, 
      clickedLinks: [], 
      totalPrice: Number(calculatedCheckoutTotal.toFixed(2)),
      missingItemsList: missingItemsList 
    });
  };

  const handleNextCheckoutStep = () => {
    if(transferState.status === 'checkout_address') setTransferState(prev => ({ ...prev, status: 'checkout_payment' }));
    else if(transferState.status === 'checkout_payment') {
      setTransferState(prev => ({ ...prev, status: 'transferring' }));
      setTimeout(() => setTransferState(prev => ({ ...prev, status: 'success' })), 2500); 
    }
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
    // setCart([]); // This would be done in the context via addOrder
    setTransferState({ status: 'idle', markets: [], breakdown: {}, clickedLinks: [], totalPrice: 0, missingItemsList: [] });
    closeCompare();
  };
  
  if (!isCompareOpen) return null;

  const renderContent = () => {
    switch (transferState.status) {
      case 'checkout_address':
        return <CheckoutAddressStep onBack={() => setTransferState(prev => ({ ...prev, status: 'idle' }))} onNext={handleNextCheckoutStep} selectedAddress={selectedAddress} setSelectedAddress={setSelectedAddress} />;
      case 'checkout_payment':
        return <CheckoutPaymentStep onBack={() => setTransferState(prev => ({ ...prev, status: 'checkout_address' }))} onNext={handleNextCheckoutStep} state={transferState} priceMatrix={priceMatrix} />;
      case 'transferring':
      case 'success':
        return <CheckoutTransferStep state={transferState} onLinkClick={handleExternalLink} onFinish={finishAllTransfers} />;
      default:
        return <ComparisonStep results={comparisonResults} split={smartSplitOptimization} onSelect={handleStartCheckout} />;
    }
  };

  return (
    <Dialog open={isCompareOpen} onOpenChange={(open) => { if (!open) { closeCompare(); setTransferState({ status: 'idle', markets: [], breakdown: {}, clickedLinks: [], totalPrice: 0, missingItemsList: [] }); }}}>
      <DialogContent className="max-w-2xl p-0 gap-0 rounded-t-[32px] sm:rounded-[32px] overflow-hidden max-h-[90dvh] flex flex-col">
        {transferState.status === 'idle' && (
          <DialogHeader className="p-6 flex-row items-center justify-between border-b">
            <div>
              <DialogTitle className="text-xl font-black">Senin Kararın</DialogTitle>
              <p className="text-xs font-bold text-primary mt-1 uppercase flex items-center gap-1"><Sparkles className="w-3.5 h-3.5"/> Tüm senaryolar analiz edildi</p>
            </div>
          </DialogHeader>
        )}
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}

const ComparisonStep = ({ results, split, onSelect }: { results: any[], split: any, onSelect: any }) => (
  <div className="flex-1 overflow-y-auto p-5 space-y-6">
    {split && split.savedAmount > 0 && (
      <div className="animate-in slide-in-from-bottom-5 duration-500 delay-100">
        <h3 className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-3 px-1">Sistem Önerisi (Maksimum Kâr)</h3>
        <div className="bg-gradient-to-br from-primary to-green-800 rounded-[24px] p-1 shadow-xl shadow-primary/20">
          <div className="bg-card rounded-[22px] p-5 relative overflow-hidden">
            <div className="absolute -right-8 -top-8 opacity-[0.03] pointer-events-none"><SplitSquareHorizontal className="w-48 h-48 text-foreground" /></div>
            
            <div className="flex items-center gap-4 mb-4">
                <div className="flex -space-x-2">
                    {split.markets.map((m: Market) => (
                        <div key={m.id} className={cn('w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-lg shadow-md border-2 border-card', m.color)}>{m.logo}</div>
                    ))}
                </div>
                <div>
                    <div className="flex items-center gap-1.5 text-primary font-black text-sm uppercase tracking-wider"><Sparkles className="w-4 h-4" /> Parçalı Sepet</div>
                    <h3 className="text-2xl font-black text-foreground tracking-tight">Kusursuz Tasarruf</h3>
                </div>
                <div className="ml-auto bg-green-100 text-green-700 font-black text-sm px-3 py-1.5 rounded-xl border border-green-200 shadow-sm">Kâr: ₺{split.savedAmount.toFixed(2)}</div>
            </div>

            <p className="text-sm text-secondary-foreground font-medium mb-5 relative z-10 pr-4">Sepeti en ucuz olduğu marketlere böldük. Birden fazla kargo ücreti ödemenize rağmen <b>tek marketten almaktan daha kârlısınız.</b></p>
            
            <div className="flex items-center justify-between mt-2 relative z-10">
              <div>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-0.5">Toplam Ödenecek</p>
                <p className="text-3xl font-black text-primary leading-none">₺{Number(split.grandTotal).toFixed(2)}</p>
              </div>
              <Button onClick={() => onSelect(split.markets, split.grandTotal, split.breakdown)} className="px-6 py-4 h-auto font-black rounded-xl shadow-lg shadow-primary/30 flex items-center gap-2">Bunu Seç <ArrowRight className="w-5 h-5" /></Button>
            </div>
          </div>
        </div>
      </div>
    )}
    <div className="animate-in slide-in-from-bottom-5 duration-500 delay-200 pb-safe">
      <h3 className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-3 px-1">Kendi Seçimim (Tek Market)</h3>
      <div className="space-y-4">
        {results.map((result, index) => {
          const isWinner = index === 0 && (!split || split.savedAmount <= 0);
          return (
            <div key={result.id} className={cn('bg-card rounded-2xl p-5 border-2 transition-all relative', isWinner ? 'border-primary/50 shadow-xl shadow-primary/10 scale-[1.01]' : 'border-border shadow-sm')}>
              {isWinner && <div className="absolute -top-3 right-5 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-full flex items-center gap-1 shadow-md"><Star className="w-3.5 h-3.5 fill-current"/> En Ucuz Tekil Sepet</div>}
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-start gap-3.5">
                  <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-inner mt-1', result.color)}>{result.logo}</div>
                  <div>
                    <h3 className={cn('font-black text-lg leading-tight', result.textColor)}>{result.name}</h3>
                    <div className="mt-1.5 flex flex-col items-start gap-1.5">
                      <span className="text-[10px] font-bold text-secondary-foreground bg-secondary px-2 py-0.5 rounded border">Kargo: ₺{result.deliveryFee.toFixed(2)}</span>
                      {result.missingItems > 0 && <div className="text-[10px] font-bold text-destructive-foreground bg-destructive/80 p-2 rounded-lg border border-destructive/20 mt-1 max-w-[180px]"><div className="flex items-center gap-1 font-black uppercase mb-1"><AlertTriangle className="w-3 h-3" /> Bu Market'te Yok:</div>{result.missingItemsList.join(', ')}</div>}
                    </div>
                  </div>
                </div>
                <div className="text-right mt-1">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-0.5">Toplam</p>
                  <p className={cn('text-2xl font-black leading-none tracking-tight', isWinner ? 'text-primary' : 'text-foreground')}>₺{Number(result.grandTotal).toFixed(2)}</p>
                </div>
              </div>
              {!result.canDeliver && result.missingItems === 0 ? (
                 <div className="w-full py-3 bg-secondary text-muted-foreground text-xs font-bold rounded-xl text-center border flex items-center justify-center gap-1"><Info className="w-4 h-4"/> Min. Tutar: ₺{result.minOrder}</div>
              ) : !result.canDeliver && result.missingItems > 0 ? (
                 <div className="w-full py-3 bg-destructive/10 text-destructive text-xs font-bold rounded-xl text-center border border-destructive/20 flex items-center justify-center gap-1"><AlertTriangle className="w-4 h-4"/> Hem eksik ürün var hem min. tutar yetersiz</div>
              ) : (
                <Button onClick={() => onSelect([result], result.grandTotal, undefined, result.missingItemsList)} className={cn('w-full py-3.5 h-auto rounded-xl font-black text-sm flex items-center justify-center gap-2', isWinner ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'bg-foreground text-background')}>Bunu Seç & İlerle <ArrowRight className="w-4 h-4" /></Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  </div>
);

const CheckoutAddressStep = ({ onBack, onNext, selectedAddress, setSelectedAddress }: any) => (
  <div className="flex flex-col h-full bg-card relative overflow-hidden flex-1 animate-in slide-in-from-right duration-300">
    <div className="p-6 border-b flex items-center justify-between flex-shrink-0">
      <h4 className="text-xl font-black text-foreground">1. Adım: Teslimat</h4>
      <Button onClick={onBack} size="icon" variant="ghost" className="rounded-full h-9 w-9 text-muted-foreground"><ChevronLeft className="w-6 h-6"/></Button>
    </div>
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      <div className="bg-emerald-50 border border-emerald-200/50 rounded-2xl p-4 flex gap-3 items-start">
        <Info className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="text-sm font-black text-emerald-900">Güvenli Yönlendirme</h4>
          <p className="text-xs font-medium text-emerald-800 mt-1 leading-relaxed">Ödeme ve teslimat süreçleri güvenliğiniz için <b>resmi market uygulamalarında</b> gerçekleşir.</p>
        </div>
      </div>
      <div className="space-y-4 select-none">
        <h3 className="text-sm font-black text-muted-foreground uppercase tracking-widest">Kayıtlı Adresleriniz</h3>
        <div onClick={() => setSelectedAddress('Ev')} className={cn('border-2 rounded-2xl p-4 flex items-center gap-4 cursor-pointer relative overflow-hidden transition-all active:scale-[0.99]', selectedAddress === 'Ev' ? 'bg-primary/5 border-primary' : 'bg-card border-border hover:border-primary/20')}>
          {selectedAddress === 'Ev' && <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[9px] font-black px-2 py-1 rounded-bl-lg">SEÇİLİ</div>}
          <div className="w-12 h-12 bg-card rounded-xl flex items-center justify-center shadow-sm flex-shrink-0 border"><MapPin className={cn('w-6 h-6', selectedAddress === 'Ev' ? 'text-primary' : 'text-slate-400')}/></div>
          <div className="flex-1"><p className={cn('text-sm font-black', selectedAddress === 'Ev' ? 'text-primary' : 'text-foreground')}>Ev</p><p className={cn('text-xs font-medium mt-0.5 line-clamp-1', selectedAddress === 'Ev' ? 'text-primary/80' : 'text-muted-foreground')}>Caferağa Mah. Moda Cad. No:12 Kadıköy</p></div>
          {selectedAddress === 'Ev' && <CheckCircle2 className="w-6 h-6 text-primary" />}
        </div>
        <div onClick={() => setSelectedAddress('İş')} className={cn('border-2 rounded-2xl p-4 flex items-center gap-4 cursor-pointer relative overflow-hidden transition-all active:scale-[0.99]', selectedAddress === 'İş' ? 'bg-primary/5 border-primary' : 'bg-card border-border hover:border-primary/20')}>
          {selectedAddress === 'İş' && <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[9px] font-black px-2 py-1 rounded-bl-lg">SEÇİLİ</div>}
          <div className="w-12 h-12 bg-card rounded-xl flex items-center justify-center shadow-sm flex-shrink-0 border"><Map className={cn('w-6 h-6', selectedAddress === 'İş' ? 'text-primary' : 'text-slate-400')}/></div>
          <div className="flex-1"><p className={cn('text-sm font-black', selectedAddress === 'İş' ? 'text-primary' : 'text-foreground')}>İş</p><p className={cn('text-xs font-medium mt-0.5 line-clamp-1', selectedAddress === 'İş' ? 'text-primary/80' : 'text-muted-foreground')}>Levent Mah. Çarşı Cad. Beşiktaş</p></div>
          {selectedAddress === 'İş' && <CheckCircle2 className="w-6 h-6 text-primary" />}
        </div>
      </div>
    </div>
    <div className="p-6 bg-card border-t pb-safe flex-shrink-0"><Button onClick={onNext} className="w-full h-12 text-lg font-black rounded-2xl shadow-xl shadow-primary/20">Sepet Özeti & Onay <ArrowRight className="w-5 h-5 ml-2" /></Button></div>
  </div>
);

const CheckoutPaymentStep = ({ onBack, onNext, state, priceMatrix }: any) => (
  <div className="flex flex-col h-full bg-card relative overflow-hidden flex-1 animate-in slide-in-from-right duration-300">
    <div className="p-6 border-b flex items-center justify-between flex-shrink-0">
      <h4 className="text-xl font-black text-foreground">2. Adım: Onay & Aktarım</h4>
      <Button onClick={onBack} size="icon" variant="ghost" className="rounded-full h-9 w-9 text-muted-foreground"><ChevronLeft className="w-6 h-6"/></Button>
    </div>
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      {state.missingItemsList.length > 0 && <div className="bg-destructive/10 border border-destructive/20 rounded-2xl p-4 shadow-sm flex items-start gap-3"><AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" /><div><h4 className="text-sm font-black text-destructive mb-1">Eksik Ürün Uyarısı</h4><p className="text-xs text-destructive/80 font-medium leading-relaxed">Şu ürünler seçtiğiniz markette bulunmuyor ve siparişinizden çıkarıldı: <b>{state.missingItemsList.join(', ')}</b>.</p></div></div>}
      <div>
        <h4 className="text-sm font-black text-foreground mb-3 flex items-center gap-2"><CreditCard className="w-4 h-4"/> Aktarılacak Sepetler</h4>
        <div className="space-y-3 bg-card border rounded-2xl p-4 shadow-sm">
          {state.markets.map((m: Market) => {
            const mTotal = Number(((state.breakdown?.[m.id]?.reduce((sum: number, item: CartItem) => sum + priceMatrix[item.product.id][m.id].price * item.quantity, 0) || 0) + m.deliveryFee).toFixed(2));
            return (<div key={m.id} className="flex items-center justify-between pb-3 border-b last:border-0 last:pb-0"><div className="flex items-center gap-3"><div className={cn('w-8 h-8 rounded-lg flex items-center justify-center text-white text-[10px] font-black shadow-sm', m.color)}>{m.logo}</div><div><span className="text-sm font-bold text-foreground block">{m.name}</span><span className="text-[10px] text-muted-foreground font-medium">Sepet & Teslimat</span></div></div><span className="text-base font-black text-foreground">₺{mTotal.toFixed(2)}</span></div>);
          })}
        </div>
      </div>
    </div>
    <div className="p-6 bg-card border-t pb-safe flex-shrink-0 shadow-[0_-10px_20px_rgba(0,0,0,0.03)]">
      <div className="flex justify-between items-center mb-4"><span className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Tahmini Toplam</span><span className="text-3xl font-black text-primary">₺{Number(state.totalPrice).toFixed(2)}</span></div>
      <Button onClick={onNext} className="w-full h-12 text-lg font-black rounded-2xl shadow-xl shadow-primary/20">Anladım, Marketlere Aktar</Button>
    </div>
  </div>
);

const CheckoutTransferStep = ({ state, onLinkClick, onFinish }: any) => (
  <div className="flex flex-col items-center justify-center h-full min-h-[50vh] p-8 text-center bg-card relative overflow-hidden flex-1 pb-safe">
    <div className="absolute top-0 inset-x-0 h-1 bg-primary/10 overflow-hidden"><div className="h-full bg-primary w-1/2 animate-[ping-pong_1s_ease-in-out_infinite]"></div></div>
    {state.status === 'transferring' ? (
      <div className="animate-in zoom-in duration-500 flex flex-col items-center">
        <div className="relative w-24 h-24 mb-6"><div className="absolute inset-0 border-4 border-primary/10 rounded-full animate-spin border-t-primary"></div><div className="absolute inset-0 flex items-center justify-center"><Network className="w-8 h-8 text-primary animate-pulse"/></div></div>
        <h3 className="text-2xl font-black text-foreground">Güvenli Bağlantı Kuruluyor</h3><p className="text-muted-foreground font-medium mt-2 max-w-xs">Sepetiniz senkronize ediliyor...</p>
      </div>
    ) : (
      <div className="animate-in slide-in-from-bottom-10 duration-500 w-full max-w-sm">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner border-4 border-white"><CheckCircle2 className="w-10 h-10 text-green-500" /></div>
        <h3 className="text-2xl font-black text-foreground mb-2">Aktarım Hazır!</h3><p className="text-muted-foreground text-sm font-medium mb-8">Ürünleriniz ilgili uygulamalara taşındı. Aşağıdaki butonlardan giderek <b>ödemenizi yapabilirsiniz.</b></p>
        <div className="space-y-3 mb-8">
          {state.markets.map((m: Market, idx: number) => {
            const isClicked = state.clickedLinks.includes(m.id);
            return (
              <Button key={m.id} onClick={() => onLinkClick(m.id, m.url)} variant={isClicked ? 'outline' : 'default'} className={cn('w-full h-auto py-4 rounded-xl font-black flex justify-between px-6 items-center gap-2 shadow-lg', isClicked && 'bg-green-50 text-green-700 border-2 border-green-500 hover:bg-green-100')}>
                <span className="flex items-center gap-2">{isClicked ? <Check className="w-5 h-5"/> : <ExternalLink className="w-4 h-4" />} {isClicked ? `${m.name} (Aktarıldı)` : `${state.markets.length > 1 ? `${idx + 1}. Sepet: ` : ''} ${m.name}'e Git & Öde`}</span>
                <span className={cn('px-2 py-1 rounded text-[10px] uppercase', isClicked ? 'bg-green-200/80' : 'bg-white/20' )}>{isClicked ? 'TAMAMLANDI' : 'BEKLİYOR'}</span>
              </Button>
            );
          })}
        </div>
        <Button onClick={onFinish} variant="secondary" className="w-full h-12 text-foreground/80 font-bold rounded-xl">İşlemi Bitir & Ana Ekrana Dön</Button>
      </div>
    )}
  </div>
);

    




