"use client";

import { useMemo, useState } from 'react';
import { ClipboardList, PlusCircle, ShoppingCart, Plus, CircleDashed, CheckCircle2 } from 'lucide-react';
import { useKilerContext } from '@/context/KilerContext';
import { generatePlannerAction } from '@/app/_eski/planlayici/actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { formatTRY } from '@/lib/utils';
import type { Product } from '@/lib/types';

type BasketLine = {
  ingredientName: string;
  amount: number;
  unit: string;
  product: Product | null;
  packagesToBuy: number;
};
type StreamMealItem = { name: string; amount?: number; unit?: string; note?: string };
type StreamMeal = { name: string; items?: StreamMealItem[] };
type PlannerStreamDoneEvent = {
  type: 'done';
  ok: boolean;
  source: 'qwen' | 'fallback';
  meals: StreamMeal[];
  error?: string;
};
type PlannerStreamStageEvent = {
  type: 'stage';
  stage?: 'start' | 'normalize' | 'qwen_request' | 'qwen_response' | 'fallback' | 'done';
  message?: string;
};
type PlannerStreamEvent = PlannerStreamDoneEvent | PlannerStreamStageEvent;

const ALIASES: Record<string, string[]> = {
  pirinc: ['pirinc', 'pilavlik', 'baldo', 'basmati', 'yasmin'],
  pilav: ['pilav', 'pirinc', 'sehriye', 'arpa sehriye', 'bulgur'],
  yogurt: ['yogurt', 'suzme yogurt', 'ayran'],
  brokoli: ['brokoli'],
  domates: ['domates', 'salca', 'domates salcasi'],
  tavuk: ['tavuk', 'gogus', 'but'],
  patates: ['patates'],
  sogan: ['sogan'],
  sarimsak: ['sarimsak'],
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

const STOP_WORDS = new Set([
  've', 'ile', 'icin', 'için', 'ya', 'da', 'tarif', 'tarifi', 'yemek', 'listesi', 'liste', 'ki',
  'su', 'bardagi', 'bardağı', 'yemek', 'kasigi', 'kaşığı', 'tatli', 'tatlı', 'cay', 'çay', 'bas', 'baş',
]);

const NON_FOOD_REGEX = /(deterjan|sabun|sampuan|şampuan|temizlik|deodorant|parfum|parfüm|krem|bakim|bakım|dis macunu|çamasir|çamaşır|yumusatici|yumuşatıcı|cop|çöp|bez)/;
const HARD_NON_FOOD_TOKENS = [
  'deterjan', 'sabun', 'sampuan', 'şampuan', 'temizlik', 'deodorant', 'parfum', 'parfüm',
  'krem', 'bakim', 'bakım', 'dis', 'diş', 'macun', 'çamasir', 'çamaşır', 'yumusatici', 'yumuşatıcı', 'kopuk', 'köpük',
];

const INGREDIENT_INTENT_GROUPS: Record<string, string[]> = {
  grain: ['pirinc', 'pilav', 'makarna', 'bulgur', 'un', 'sehriye'],
  dairy: ['sut', 'yogurt', 'peynir', 'labne', 'kefir', 'ayran'],
  meat: ['tavuk', 'et', 'kiyma', 'balik', 'hindi', 'sucuk'],
  produce: ['domates', 'patates', 'sogan', 'brokoli', 'salatalik', 'biber', 'sarimsak', 'limon'],
  fat: ['yag', 'zeytinyagi', 'tereyagi'],
};

const inferIntentGroup = (tokens: string[]): keyof typeof INGREDIENT_INTENT_GROUPS | null => {
  for (const [group, words] of Object.entries(INGREDIENT_INTENT_GROUPS)) {
    if (tokens.some((t) => words.some((w) => t.includes(w)))) return group as keyof typeof INGREDIENT_INTENT_GROUPS;
  }
  return null;
};

const stripLeadingMeasureWords = (input: string) => {
  return input
    .replace(/^\s*(su\s+barda[ğg][ıi]|yemek\s+kaş[ıi][ğg][ıi]|tatl[ıi]\s+kaş[ıi][ğg][ıi]|çay\s+kaş[ıi][ğg][ıi]|kase|paket|adet|baş|dilim)\s+/i, '')
    .trim();
};

const normalizeUnit = (unit: string) => {
  const u = slug(unit);
  if (u === 'lt') return 'l';
  return u;
};

const estimatePackagesForLine = (line: { amount: number; unit: string; product: Product | null }) => {
  if (!line.product) return 0;
  const amount = Math.max(0, Number(line.amount) || 0);
  if (!amount) return 1;

  const reqUnit = normalizeUnit(line.unit || 'adet');
  const product = line.product;

  if (product.unitType === 'adet') return Math.max(1, Math.ceil(amount));

  let requiredBaseAmount = amount;
  if (product.unitType === 'kg') {
    if (reqUnit === 'g') requiredBaseAmount = amount / 1000;
    else if (reqUnit === 'kg') requiredBaseAmount = amount;
    else return 1;
  } else if (product.unitType === 'L') {
    if (reqUnit === 'ml') requiredBaseAmount = amount / 1000;
    else if (reqUnit === 'l') requiredBaseAmount = amount;
    else return 1;
  }

  return Math.max(1, Math.ceil(requiredBaseAmount / Math.max(0.0001, product.baseAmount)));
};

const expandTokens = (v: string) => {
  const base = slug(v)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  const out = new Set(base);
  Object.entries(ALIASES).forEach(([k, values]) => {
    if (base.includes(k) || values.some((x) => base.includes(x))) {
      out.add(k);
      values.forEach((x) => out.add(x));
    }
  });
  return Array.from(out);
};

const parseIngredients = (text: string): Array<{ name: string; amount: number; unit: string }> => {
  const splitInlineMeasuredItems = (raw: string): string[] => {
    const starts: number[] = [];
    const re = /(?:^|\s)(\d+(?:[.,]\d+)?)(?:\s*(?:kg|g|lt|l|ml|adet|su\s+barda[ğg][ıi]|yemek\s+kaş[ıi][ğg][ıi]|tatl[ıi]\s+kaş[ıi][ğg][ıi]|çay\s+kaş[ıi][ğg][ıi]|kase|paket|baş|dilim))?\s+[a-zA-ZçğıöşüÇĞİÖŞÜ]/gi;
    let m: RegExpExecArray | null = null;
    while ((m = re.exec(raw)) !== null) {
      const idx = m.index + (raw[m.index] === ' ' ? 1 : 0);
      starts.push(idx);
    }
    if (starts.length <= 1) return [raw];

    const parts: string[] = [];
    for (let i = 0; i < starts.length; i++) {
      const start = starts[i];
      const end = i + 1 < starts.length ? starts[i + 1] : raw.length;
      const piece = raw.slice(start, end).trim();
      if (piece) parts.push(piece);
    }
    return parts.length ? parts : [raw];
  };

  const hasStrongSeparator = /[\n,;]/.test(text);
  const chunks = text
    .split(/\n|,|;/g)
    .flatMap((v) => splitInlineMeasuredItems(v))
    .map((v) => v.trim())
    .filter(Boolean);

  // Kullanıcı "domates pilav süt" gibi virgülsüz/tek satır giriş yaptığında
  // kısa kelime listesini otomatik malzeme satırlarına ayır.
  const expandedChunks = chunks.flatMap((raw) => {
    const s = slug(raw);
    const words = s.split(/\s+/).filter(Boolean);
    const hasAmount = /^(\d+(?:[.,]\d+)?)\s*(kg|g|lt|l|ml|adet)?\s+(.+)$/i.test(raw);
    const canAutoSplit =
      !hasStrongSeparator &&
      !hasAmount &&
      words.length >= 2 &&
      words.length <= 8 &&
      words.every((w) => w.length >= 2 && !STOP_WORDS.has(w));
    if (!canAutoSplit) return [raw];
    return words;
  });

  const parsed = expandedChunks.map((raw) => {
    const amountMatch = raw.match(/^(\d+(?:[.,]\d+)?)\s*(kg|g|lt|l|ml|adet|su\s+barda[ğg][ıi]|yemek\s+kaş[ıi][ğg][ıi]|tatl[ıi]\s+kaş[ıi][ğg][ıi]|çay\s+kaş[ıi][ğg][ıi]|kase|paket|baş|dilim)?\s+(.+)$/i);
    if (!amountMatch) {
      return { name: stripLeadingMeasureWords(raw), amount: 1, unit: 'adet' };
    }
    const amount = Number(amountMatch[1].replace(',', '.')) || 1;
    const unitRaw = (amountMatch[2] || 'adet').toLowerCase();
    const unit = unitRaw === 'lt' ? 'l' : unitRaw;
    const name = stripLeadingMeasureWords(amountMatch[3]);
    return { name, amount, unit };
  });

  return parsed
    .filter((p) => p.name.trim().length >= 2)
    .slice(0, 40);
};

export default function PlannerView() {
  const { products, addToCart, getMinPriceData } = useKilerContext();
  const { toast } = useToast();
  const [inputText, setInputText] = useState('');
  const [isAiParsing, setIsAiParsing] = useState(false);
  const [parseStatus, setParseStatus] = useState<string>('');
  const [parseStage, setParseStage] = useState<'start' | 'normalize' | 'qwen_request' | 'qwen_response' | 'fallback' | 'done' | null>(null);

  const lines = useMemo<BasketLine[]>(() => {
    const ingredients = parseIngredients(inputText);
    if (!ingredients.length) return [];

    const findBestProduct = (name: string): Product | null => {
      const tokens = expandTokens(name);
      const ingredientSlug = slug(name);
      const ingredientLooksFood = !NON_FOOD_REGEX.test(ingredientSlug);
      const ingredientGroup = inferIntentGroup(tokens);
      const matchedFamilies = Object.entries(ALIASES).filter(([k, values]) =>
        tokens.includes(k) || values.some((value) => tokens.includes(value))
      );
      let best: Product | null = null;
      let bestScore = -1;

      products.forEach((p) => {
        const n = slug(p.name);
        const words = n.split(/[^a-z0-9]+/).filter(Boolean);
        const productLooksNonFood = NON_FOOD_REGEX.test(n);
        const productGroup = inferIntentGroup(words);
        if (ingredientLooksFood && productLooksNonFood) return;
        if (ingredientLooksFood && HARD_NON_FOOD_TOKENS.some((token) => words.includes(token))) return;
        if (ingredientGroup && productGroup && ingredientGroup !== productGroup) return;

        const familyHit =
          matchedFamilies.length === 0
            ? false
            : matchedFamilies.some(([k, values]) =>
                [k, ...values].some((token) => n.includes(token))
              );
        const score = tokens.reduce((sum, t) => {
          if (n === t) return sum + 7;
          if (words.includes(t)) return sum + 5;
          if (n.startsWith(t) || t.startsWith(n)) return sum + 4;
          if (n.includes(t)) return sum + 2;
          return sum;
        }, 0);
        const strictOverlap = tokens.filter((token) => words.includes(token) || n.includes(token)).length;
        if (ingredientGroup && !productGroup && strictOverlap === 0) return;

        const pilavBoost =
          tokens.includes('pilav') && (n.includes('pirinc') || n.includes('baldo') || n.includes('pilavlik'))
            ? 4
            : 0;
        const sutBoost = tokens.includes('sut') && n.includes('sut') ? 3 : 0;
        const domatesBoost = tokens.includes('domates') && n.includes('domates') ? 3 : 0;
        const familyScore = matchedFamilies.length > 0 ? (familyHit ? 6 : -8) : 0;
        const totalScore = score + pilavBoost + sutBoost + domatesBoost + familyScore + (strictOverlap >= 2 ? 2 : 0);
        if (tokens.length >= 2 && strictOverlap === 0) return;
        if (totalScore > bestScore) {
          bestScore = totalScore;
          best = p;
        }
      });
      const minScore = tokens.length <= 1 ? 4 : 5;
      return bestScore >= minScore ? best : null;
    };

    return ingredients.map((it) => ({
      ingredientName: it.name,
      amount: it.amount,
      unit: it.unit,
      product: findBestProduct(it.name),
      packagesToBuy: 1,
    }));
  }, [inputText, products]);

  const linesWithQuantity = useMemo(() => {
    return lines.map((line) => ({ ...line, packagesToBuy: estimatePackagesForLine(line) }));
  }, [lines]);

  const totals = useMemo(() => {
    const matched = linesWithQuantity.filter((l) => !!l.product);
    const unmatched = linesWithQuantity.filter((l) => !l.product);
    const estimatedTotal = matched.reduce((sum, l) => {
      if (!l.product) return sum;
      const { price } = getMinPriceData(l.product.id);
      return sum + (price * l.packagesToBuy);
    }, 0);
    return { matched, unmatched, estimatedTotal };
  }, [linesWithQuantity, getMinPriceData]);

  const prepareSmartBasket = () => {
    if (!totals.matched.length) {
      toast({ title: 'Eşleşme Yok', description: 'Malzeme adlarını biraz daha net yazın.' });
      return;
    }
    const unique = new Map<string, Product>();
    totals.matched.forEach((m) => {
      if (m.product) unique.set(m.product.id, m.product);
    });
    totals.matched.forEach((line) => {
      if (!line.product) return;
      addToCart(line.product, line.packagesToBuy);
    });
    toast({ title: 'Akıllı Sepet Hazır', description: `${unique.size} ürün sepete eklendi.` });
  };

  const addSingleLineToCart = (line: BasketLine) => {
    if (!line.product) return;
    addToCart(line.product, line.packagesToBuy);
    toast({
      title: 'Ürün Eklendi',
      description: `${line.product.name} (${line.packagesToBuy} adet/paket) sepete eklendi.`,
    });
  };

  const parseWithAi = async () => {
    const planText = inputText.trim();
    if (planText.length < 2) return;
    setIsAiParsing(true);
    setParseStatus('Hazırlanıyor...');
    setParseStage('start');
    try {
      const response = await fetch('/api/planner-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planText }),
      });

      if (!response.ok || !response.body) {
        throw new Error('Streaming başlatılamadı');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let donePayload: PlannerStreamDoneEvent | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let sepIndex = buffer.indexOf('\n\n');
        while (sepIndex !== -1) {
          const rawEvent = buffer.slice(0, sepIndex);
          buffer = buffer.slice(sepIndex + 2);
          const dataLine = rawEvent
            .split('\n')
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.replace(/^data:\s*/, ''))
            .join('');

          if (dataLine) {
            const event = JSON.parse(dataLine) as PlannerStreamEvent;
            if (event?.type === 'stage') {
              setParseStatus(event.message || 'Ayrıştırılıyor...');
              if (event?.stage) setParseStage(event.stage);
            }
            if (event?.type === 'done') {
              donePayload = event;
              setParseStage('done');
            }
          }
          sepIndex = buffer.indexOf('\n\n');
        }
      }

      if (!donePayload) {
        throw new Error('Ayrıştırma sonucu alınamadı');
      }

      const meals = Array.isArray(donePayload.meals) ? donePayload.meals : [];
      if (!meals.length) {
        toast({ title: 'Makul Ayrıştırma Başarısız', description: 'Malzemeler çözümlenemedi.' });
        return;
      }

      const lines = meals.flatMap((meal: StreamMeal) =>
        (meal.items || []).map((item: StreamMealItem) => `${item.amount || 1} ${item.unit || 'adet'} ${item.name}`.trim())
      );
      const unique = Array.from(new Set(lines)).slice(0, 40);
      setInputText(unique.join('\n'));
      toast({
        title: 'Makul Ayrıştırma Tamam',
        description: donePayload.source === 'qwen'
          ? `${unique.length} malzeme satırı oluşturuldu.`
          : `Fallback ile ${unique.length} satır oluşturuldu.`,
      });
    } catch {
      // streaming fail olursa mevcut server action ile güvenli fallback
      try {
        setParseStatus('Yedek ayrıştırma çalışıyor...');
        setParseStage('fallback');
        const result = await generatePlannerAction({ planText });
        const lines = result.meals.flatMap((meal) =>
          meal.items.map((item) => `${item.amount || 1} ${item.unit || 'adet'} ${item.name}`.trim())
        );
        const unique = Array.from(new Set(lines)).slice(0, 40);
        if (unique.length) {
          setInputText(unique.join('\n'));
          toast({
            title: 'Makul Ayrıştırma Tamam',
            description: result.source === 'qwen'
              ? `${unique.length} malzeme satırı oluşturuldu.`
              : `Fallback ile ${unique.length} satır oluşturuldu.`,
          });
        } else {
          toast({ variant: 'destructive', title: 'Makul Ayrıştırma Hatası', description: 'Lütfen tekrar deneyin.' });
        }
      } catch {
        toast({ variant: 'destructive', title: 'Makul Ayrıştırma Hatası', description: 'Lütfen tekrar deneyin.' });
      }
    } finally {
      setIsAiParsing(false);
      setParseStatus('');
      setParseStage(null);
    }
  };

  const stageProgressMap: Record<NonNullable<typeof parseStage>, number> = {
    start: 15,
    normalize: 35,
    qwen_request: 55,
    qwen_response: 80,
    fallback: 75,
    done: 100,
  };
  const parseProgress = parseStage ? stageProgressMap[parseStage] : 0;

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      <section className="rounded-3xl border bg-card p-4 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2 text-primary mb-2">
          <ClipboardList className="w-5 h-5" />
          <h1 className="text-xl sm:text-2xl font-black">Akıllı Sepet</h1>
        </div>
        <p className="text-sm text-muted-foreground font-medium mb-4">
          Malzemeleri yazın, platform hızlıca ürünleri eşleştirip sepetinizi otomatik hazırlasın.
        </p>
        <p className="text-xs sm:text-sm text-muted-foreground/90 font-semibold mb-3">
          En iyi sonuç için malzemeleri adet/miktar ile yazın; ürünleri virgül, noktalı virgül veya satır satır ayırın. Örn: <span className="font-black">2 adet domates, 1 kg pirinç; 1 litre süt</span>
        </p>
        <Textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Örn: brokoli, pilav, yoğurt&#10;2 adet domates&#10;1 kg tavuk"
          className="min-h-28 text-sm"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button onClick={prepareSmartBasket} disabled={!totals.matched.length} className="font-black">
            <ShoppingCart className="w-4 h-4 mr-2" />
            Akıllı Sepeti Hazırla
          </Button>
          <Button
            type="button"
            variant="outline"
            className="font-black"
            onClick={parseWithAi}
            disabled={isAiParsing || inputText.trim().length < 2}
          >
            {isAiParsing ? 'Makul Çözümlüyor...' : 'Makul Ayrıştır'}
          </Button>
          {isAiParsing && (
            <div className="w-full sm:w-80 rounded-xl border bg-muted/30 px-2.5 py-2">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  {parseStage === 'done' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <CircleDashed className="w-3.5 h-3.5 animate-spin" />}
                  {parseStatus || 'Ayrıştırılıyor...'}
                </span>
                <span className="text-primary">{parseProgress}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-border/70 overflow-hidden">
                <div className="h-full bg-primary transition-all duration-500" style={{ width: `${parseProgress}%` }} />
              </div>
            </div>
          )}
        </div>
      </section>

      {!!linesWithQuantity.length && (
        <section className="rounded-3xl border bg-card p-4 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-black">Eşleşen Malzemeler</h2>
            <Button onClick={prepareSmartBasket} disabled={!totals.matched.length} className="font-black">
              <PlusCircle className="w-4 h-4 mr-2" />
              Tümünü Sepete Ekle
            </Button>
          </div>

          <div className="space-y-2">
            {totals.matched.slice(0, 30).map((l, idx) => (
              <div key={`m-${idx}`} className="flex items-center justify-between gap-3 rounded-xl border p-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">{l.ingredientName} ({l.amount} {l.unit}) → {l.product?.name}</p>
                  <p className="text-[11px] text-muted-foreground font-semibold mt-0.5">
                    Önerilen alım: {l.packagesToBuy} adet/paket
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-black text-primary whitespace-nowrap">
                    {l.product ? formatTRY(getMinPriceData(l.product.id).price * l.packagesToBuy) : '-'}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    className="h-8 px-3 text-xs font-black whitespace-nowrap"
                    onClick={() => addSingleLineToCart(l)}
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    Sepete Ekle
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {totals.unmatched.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
              <p className="text-xs font-black text-amber-700">Eşleşmeyen Malzemeler</p>
              <p className="text-xs text-amber-700 mt-1">
                {totals.unmatched.map((u) => `${u.ingredientName} (${u.amount} ${u.unit})`).join(', ')}
              </p>
            </div>
          )}

          <div className="text-right">
            <p className="text-xs text-muted-foreground font-bold">Tahmini Toplam</p>
            <p className="text-2xl font-black text-primary">{formatTRY(totals.estimatedTotal)}</p>
          </div>
        </section>
      )}
    </div>
  );
}
