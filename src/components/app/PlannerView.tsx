"use client";

import { useMemo, useState } from 'react';
import { Bot, ClipboardList, Loader2, PlusCircle, Sparkles } from 'lucide-react';
import { useKilerContext } from '@/context/KilerContext';
import { generatePlannerAction, type PlannerMeal } from '@/app/planlayici/actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { formatTRY } from '@/lib/utils';
import type { Product } from '@/lib/types';

type PlannerMatch = {
  mealName: string;
  ingredientName: string;
  amount: number;
  unit: string;
  note: string;
  product: Product | null;
};

const ALIASES: Record<string, string[]> = {
  pirinc: ['pirinc', 'pilavlik', 'baldo', 'basmati'],
  pilav: ['pilav', 'pirinc', 'sehriye', 'bulgur'],
  yogurt: ['yogurt', 'suzme yogurt', 'ayran'],
  brokoli: ['brokoli'],
  domates: ['domates', 'salca'],
  tavuk: ['tavuk', 'gogus', 'but'],
  makarna: ['makarna', 'spagetti', 'penne'],
};

const slug = (v: string) =>
  v
    .toLowerCase()
    .replaceAll('ı', 'i')
    .replaceAll('ö', 'o')
    .replaceAll('ü', 'u')
    .replaceAll('ş', 's')
    .replaceAll('ç', 'c')
    .replaceAll('ğ', 'g');

const expandTokens = (v: string) => {
  const base = slug(v).split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
  const out = new Set(base);
  Object.entries(ALIASES).forEach(([k, values]) => {
    if (base.includes(k) || values.some((x) => base.includes(x))) {
      out.add(k);
      values.forEach((x) => out.add(x));
    }
  });
  return Array.from(out);
};

export default function PlannerView() {
  const { products, addToCart, getMinPriceData } = useKilerContext();
  const { toast } = useToast();
  const [planText, setPlanText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [meals, setMeals] = useState<PlannerMeal[]>([]);

  const matches = useMemo<PlannerMatch[]>(() => {
    if (!meals.length) return [];

    const findBestProduct = (name: string): Product | null => {
      const tokens = expandTokens(name);
      let best: Product | null = null;
      let bestScore = -1;

      products.forEach((p) => {
        const n = slug(p.name);
        const score = tokens.reduce((sum, t) => sum + (n.includes(t) ? 1 : 0), 0);
        if (score > bestScore) {
          bestScore = score;
          best = p;
        }
      });

      return bestScore > 0 ? best : null;
    };

    const out: PlannerMatch[] = [];
    meals.forEach((meal) => {
      meal.items.forEach((it) => {
        out.push({
          mealName: meal.name,
          ingredientName: it.name,
          amount: it.amount || 1,
          unit: it.unit || 'adet',
          note: it.note || 'Gerekli malzeme',
          product: findBestProduct(it.name),
        });
      });
    });
    return out;
  }, [meals, products]);

  const totals = useMemo(() => {
    const matched = matches.filter((m) => !!m.product);
    const unmatched = matches.filter((m) => !m.product);
    const estimatedTotal = matched.reduce((sum, m) => {
      if (!m.product) return sum;
      const { price } = getMinPriceData(m.product.id);
      return sum + price;
    }, 0);
    return { matched, unmatched, estimatedTotal };
  }, [matches, getMinPriceData]);

  const handleGeneratePlan = async () => {
    if (!planText.trim() || isGenerating) return;
    setIsGenerating(true);
    const result = await generatePlannerAction({ planText });
    setMeals(result.meals);
    if (!result.ok) {
      toast({ title: 'Plan Fallback ile Oluşturuldu', description: result.error });
    } else {
      toast({ title: 'Plan Hazır', description: 'Makul Şef ile yemek ve malzeme planı oluşturuldu.' });
    }
    setIsGenerating(false);
  };

  const addMatchedToCart = () => {
    const unique = new Map<string, Product>();
    totals.matched.forEach((m) => {
      if (m.product) unique.set(m.product.id, m.product);
    });
    unique.forEach((p) => addToCart(p, 1));
    toast({ title: 'Sepete Eklendi', description: `${unique.size} ürün otomatik sepete eklendi.` });
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      <section className="rounded-3xl border bg-card p-4 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2 text-primary mb-2">
          <ClipboardList className="w-5 h-5" />
          <h1 className="text-xl sm:text-2xl font-black">Planlayıcı</h1>
        </div>
        <p className="text-sm text-muted-foreground font-medium mb-4">
          Yapmak istediğin yemekleri yaz. Makul Şef planı çıkarır, sistem ürünleri eşleyip alışverişi otomatik hazırlar.
        </p>
        <Textarea
          value={planText}
          onChange={(e) => setPlanText(e.target.value)}
          placeholder="Örn: brokoli pilav yoğurt&#10;yarın: tavuk çorba&#10;haftasonu: makarna"
          className="min-h-28 text-sm"
          disabled={isGenerating}
        />
        <div className="mt-3 flex items-center gap-2">
          <Button onClick={handleGeneratePlan} disabled={!planText.trim() || isGenerating} className="font-black">
            {isGenerating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Makul Şef Planlıyor</> : <><Bot className="w-4 h-4 mr-2" />Planı Oluştur</>}
          </Button>
          <span className="text-[11px] text-muted-foreground font-semibold">
            Plan ve eşleştirme otomatik hazırlanır.
          </span>
        </div>
      </section>

      {isGenerating && (
        <section className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
          <div className="flex items-center gap-2 text-primary">
            <Loader2 className="w-4 h-4 animate-spin" />
            <p className="text-sm font-black">Şef planı ve malzeme akışını hazırlıyor...</p>
          </div>
        </section>
      )}

      {!!meals.length && (
        <section className="rounded-3xl border bg-card p-4 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="text-lg sm:text-xl font-black">Plan Sonucu</h2>
            </div>
            <Button onClick={addMatchedToCart} className="font-black">
              <PlusCircle className="w-4 h-4 mr-2" />
              Eşleşenleri Sepete Ekle
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {meals.map((meal, idx) => (
              <div key={`${meal.name}-${idx}`} className="rounded-2xl border p-4 bg-secondary/20">
                <p className="font-black text-foreground">{meal.name}</p>
                <ul className="mt-2 space-y-1.5">
                  {meal.items.map((it, i) => (
                    <li key={`${it.name}-${i}`} className="text-sm text-secondary-foreground">
                      {it.name} • {it.amount || 1} {it.unit || 'adet'}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border p-4">
            <p className="text-sm font-black mb-2">Alışveriş Eşleşmesi</p>
            <p className="text-xs text-muted-foreground mb-3">
              Eşleşen ürünler market verilerinden çekilir. Eşleşmeyenleri manuel ekleyebilirsin.
            </p>
            <div className="space-y-2">
              {totals.matched.slice(0, 20).map((m, idx) => (
                <div key={`m-${idx}`} className="flex items-center justify-between rounded-xl border p-2.5">
                  <div>
                    <p className="text-sm font-bold">{m.ingredientName} → {m.product?.name}</p>
                    <p className="text-[11px] text-muted-foreground">{m.mealName}</p>
                  </div>
                  <p className="text-sm font-black text-primary">{m.product ? formatTRY(getMinPriceData(m.product.id).price) : '-'}</p>
                </div>
              ))}
            </div>

            {totals.unmatched.length > 0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
                <p className="text-xs font-black text-amber-700">Eşleşmeyen Malzemeler</p>
                <p className="text-xs text-amber-700 mt-1">
                  {totals.unmatched.map((u) => u.ingredientName).join(', ')}
                </p>
              </div>
            )}

            <div className="mt-4 text-right">
              <p className="text-xs text-muted-foreground font-bold">Tahmini Toplam</p>
              <p className="text-2xl font-black text-primary">{formatTRY(totals.estimatedTotal)}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
