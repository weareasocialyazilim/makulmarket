import { z } from 'zod';

const PlannerInputSchema = z.object({
  planText: z.string().min(2).max(800),
});

const PlannerItemSchema = z.object({
  name: z.string().min(2).max(80),
  amount: z.number().positive().max(20).optional(),
  unit: z.string().max(16).optional(),
  note: z.string().max(80).optional(),
});

const PlannerMealSchema = z.object({
  name: z.string().min(2).max(80),
  items: z.array(PlannerItemSchema).min(1).max(12),
});

const PlannerResponseSchema = z.object({
  meals: z.array(PlannerMealSchema).min(1).max(6),
});

export type PlannerMeal = z.infer<typeof PlannerMealSchema>;
type NormalizedPlannerItem = { name: string; amount: number; unit: string; note: string };
const NON_FOOD_REGEX = /(deterjan|sabun|sampuan|şampuan|temizlik|deodorant|parfum|parfüm|krem|bakim|bakım|dis macunu|çamasir|çamaşır|yumusatici|yumuşatıcı|camasir suyu|çamaşır suyu)/;

export type PlannerProgressStage =
  | 'start'
  | 'normalize'
  | 'qwen_request'
  | 'qwen_response'
  | 'fallback'
  | 'done';

export type PlannerResult =
  | { ok: true; meals: PlannerMeal[]; source: 'qwen' | 'fallback' }
  | { ok: false; error: string; meals: PlannerMeal[]; source: 'fallback' };

function normalizeText(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

function toSlug(v: string): string {
  return (v || '')
    .toLowerCase()
    .replaceAll('ı', 'i')
    .replaceAll('ö', 'o')
    .replaceAll('ü', 'u')
    .replaceAll('ş', 's')
    .replaceAll('ç', 'c')
    .replaceAll('ğ', 'g');
}

function getQwenModelList() {
  const envList = (process.env.QWEN_MODELS || '')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);
  const baseModel = (process.env.QWEN_MODEL || '').trim();
  return Array.from(new Set([
    ...envList,
    baseModel,
    'qwen-plus',
    'qwen-turbo',
  ].filter(Boolean)));
}

function normalizePlannerUnit(unit: string) {
  const u = toSlug(unit);
  if (['kg', 'kilo', 'kilogram'].includes(u)) return 'kg';
  if (['g', 'gr', 'gram'].includes(u)) return 'g';
  if (['l', 'lt', 'litre', 'liter'].includes(u)) return 'l';
  if (['ml', 'mililitre', 'milliliter'].includes(u)) return 'ml';
  if (['adet', 'paket', 'kutu', 'sise', 'şişe', 'bas', 'baş'].includes(u)) return 'adet';
  return 'adet';
}

function extractJsonObject(content: unknown): any {
  if (typeof content === 'object' && content !== null) return content;
  const raw = normalizeText(content);
  if (!raw) return {};
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      const maybeJson = cleaned.slice(start, end + 1);
      try {
        return JSON.parse(maybeJson);
      } catch {
        return {};
      }
    }
  }
  return {};
}

function fallbackMeals(planText: string): PlannerMeal[] {
  const rawChunks = planText
    .split(/\n|,|;/g)
    .map((v) => v.trim())
    .filter(Boolean);

  const maybeSingleLine = rawChunks.length === 1 ? rawChunks[0] : '';
  const softTokens = maybeSingleLine
    ? toSlug(maybeSingleLine)
        .split(/\s+/)
        .map((v) => v.trim())
        .filter((v) => v.length >= 2)
        .slice(0, 8)
    : [];

  const ingredientTokens = softTokens.length >= 2 ? softTokens : rawChunks.slice(0, 8);
  const normalizedItems = ingredientTokens
    .map((name) => name.trim())
    .filter((name) => name.length >= 2)
    .slice(0, 8)
    .map((name) => ({ name, amount: 1, unit: 'adet', note: 'Kullanıcı girdisi' as const }));

  if (normalizedItems.length >= 2) {
    return [
      {
        name: 'Akıllı Alışveriş Listesi',
        items: normalizedItems,
      },
    ];
  }

  const single = normalizeText(rawChunks[0] || planText);
  if (!single) return [];
  return [
    {
      name: 'Akıllı Alışveriş Listesi',
      items: [{ name: single.slice(0, 70), amount: 1, unit: 'adet', note: 'Kullanıcı girdisi' }],
    },
  ];
}

function normalizeMeals(raw: any, planText: string): PlannerMeal[] {
  const base = Array.isArray(raw?.meals)
    ? raw.meals
    : Array.isArray(raw?.items)
      ? [{ name: 'Akıllı Alışveriş Listesi', items: raw.items }]
      : Array.isArray(raw)
        ? raw
        : [];

  const sourceTokens = toSlug(planText)
    .split(/[^a-z0-9]+/)
    .map((v) => v.trim())
    .filter((v) => v.length >= 2);
  const sourceTokenSet = new Set(sourceTokens);

  const meals = base
    .map((meal: any) => {
      const mealName = normalizeText(meal?.name) || normalizeText(meal?.title);
      const itemsRaw = Array.isArray(meal?.items) ? meal.items : [];
      const items = itemsRaw
        .map((it: any) => ({
          name: normalizeText(it?.name),
          amount: Number(it?.amount) > 0 ? Number(it.amount) : 1,
          unit: normalizePlannerUnit(normalizeText(it?.unit) || 'adet'),
          note: normalizeText(it?.note) || 'Gerekli malzeme',
        }))
        .filter((it: any) => !NON_FOOD_REGEX.test(toSlug(it.name)))
        .filter((it: any) => {
          if (sourceTokenSet.size === 0) return it.name.length >= 2;
          const itemTokens = toSlug(it.name)
            .split(/[^a-z0-9]+/)
            .map((v) => v.trim())
            .filter((v) => v.length >= 2);
          return itemTokens.some((t) => sourceTokenSet.has(t));
        })
        .filter((it: any) => it.name.length >= 2)
        .slice(0, 12);

      if (!mealName || !items.length) return null;
      return { name: mealName.slice(0, 80), items };
    })
    .filter((m: PlannerMeal | null): m is PlannerMeal => !!m);

  if (!meals.length) return fallbackMeals(planText);

  const merged = meals.flatMap((m: PlannerMeal) => m.items);
  const dedup = new Map<string, NormalizedPlannerItem>();
  merged.forEach((item: NormalizedPlannerItem) => {
    const key = toSlug(item.name);
    if (!key) return;
    if (!dedup.has(key)) dedup.set(key, item);
  });

  const mergedMeal: PlannerMeal = {
    name: 'Akıllı Alışveriş Listesi',
    items: Array.from(dedup.values()).slice(0, 16),
  };

  if (!mergedMeal.items.length) return fallbackMeals(planText);
  return [mergedMeal];
}

export async function generatePlannerPlan(args: {
  planText: string;
  onProgress?: (stage: PlannerProgressStage, message: string) => void;
}): Promise<PlannerResult> {
  const parsedInput = PlannerInputSchema.safeParse({ planText: args.planText });
  if (!parsedInput.success) {
    return { ok: false, error: 'Lütfen geçerli bir plan girin.', meals: [], source: 'fallback' };
  }

  const notify = args.onProgress || (() => {});
  const planText = parsedInput.data.planText.trim();
  notify('start', 'Metin alındı');
  notify('normalize', 'Malzeme ifadeleri temizleniyor');

  const apiKey = process.env.QWEN_API_KEY;
  if (!apiKey) {
    notify('fallback', 'Şef motoru ayarı yok, fallback çalışıyor');
    return { ok: false, error: 'Şef motoru ayarı eksik.', meals: fallbackMeals(planText), source: 'fallback' };
  }

  const systemPrompt = `Sen Makul Market için akıllı alışveriş ayrıştırıcısın.
Görevin: Kullanıcının yazdığı metni yalnızca alışveriş malzemelerine dönüştür.
Sadece JSON döndür, ekstra metin yazma.
JSON formatı:
{
  "meals": [
    {
      "name": "Akıllı Alışveriş Listesi",
      "items": [
        { "name": "malzeme", "amount": 1, "unit": "adet", "note": "kısa açıklama" }
      ]
    }
  ]
}
Kurallar:
- Türkçe yaz.
- Tek bir liste üret (name: "Akıllı Alışveriş Listesi").
- items içinde sadece kullanıcı metninden çıkan malzemeler olsun.
- Tarif/menü/yemek adı uydurma, kullanıcı yazmadıysa ekleme yapma.
- Alakasız, kozmetik/temizlik ürünleri veya sahte malzeme ekleme.
- amount ve unit mümkünse kullanıcıya sadık kalsın, emin değilsen amount=1, unit="adet" kullan.`;

  const userPrompt = `Kullanıcı planı: ${planText}`;

  let timeout: ReturnType<typeof setTimeout> | null = null;
  try {
    notify('qwen_request', 'Makul Şef ile analiz yapılıyor');
    const modelsToTry = getQwenModelList();
    let data: any = null;

    for (const model of modelsToTry) {
      const controller = new AbortController();
      timeout = setTimeout(() => controller.abort(), 10000);
      try {
        const response = await fetch('https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            temperature: 0.4,
            response_format: { type: 'json_object' },
          }),
          signal: controller.signal,
        });

        clearTimeout(timeout);
        timeout = null;

        if (!response.ok) continue;
        data = await response.json();
        if (data?.choices?.[0]?.message?.content) break;
      } catch {
        // try next model
      } finally {
        if (timeout) {
          clearTimeout(timeout);
          timeout = null;
        }
      }
    }

    if (!data?.choices?.[0]?.message?.content) {
      notify('fallback', 'Yanıt alınamadı, fallback plan üretildi');
      const meals = fallbackMeals(planText);
      return { ok: false, error: 'Şef yanıtı alınamadı. Fallback plan kullanıldı.', meals, source: 'fallback' };
    }

    notify('qwen_response', 'Yanıt doğrulanıyor');
    const content = data?.choices?.[0]?.message?.content;
    const raw = extractJsonObject(content);
    const meals = normalizeMeals(raw, planText);
    const valid = PlannerResponseSchema.safeParse({ meals });
    if (!valid.success) {
      notify('fallback', 'Format geçersiz, fallback plan üretildi');
      const fallback = fallbackMeals(planText);
      return { ok: false, error: 'Plan formatı geçersizdi. Fallback plan kullanıldı.', meals: fallback, source: 'fallback' };
    }

    notify('done', 'Ayrıştırma tamamlandı');
    return { ok: true, meals: valid.data.meals, source: 'qwen' };
  } catch {
    notify('fallback', 'İşlem hatası, fallback plan üretildi');
    const meals = fallbackMeals(planText);
    return { ok: false, error: 'Plan üretiminde hata oluştu. Fallback plan kullanıldı.', meals, source: 'fallback' };
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
