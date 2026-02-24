"use server";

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
export type PlannerResult =
  | { ok: true; meals: PlannerMeal[]; source: 'qwen' | 'fallback' }
  | { ok: false; error: string; meals: PlannerMeal[]; source: 'fallback' };

function normalizeText(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

function fallbackMeals(planText: string): PlannerMeal[] {
  const rawChunks = planText
    .split(/\n|,|;/g)
    .map((v) => v.trim())
    .filter(Boolean)
    .slice(0, 4);

  const meals = (rawChunks.length ? rawChunks : [planText]).map((name, idx) => ({
    name: name.slice(0, 70),
    items: [
      { name: name.slice(0, 70), amount: 1, unit: 'adet', note: 'Ana malzeme' },
      { name: 'soğan', amount: 1, unit: 'adet', note: 'Lezzet tabanı' },
      { name: 'zeytinyağı', amount: 1, unit: 'adet', note: 'Pişirme için' },
    ],
  }));

  return meals.slice(0, Math.max(1, Math.min(4, meals.length + (rawChunks.length < 2 ? 1 : 0))));
}

function normalizeMeals(raw: any, planText: string): PlannerMeal[] {
  const base = Array.isArray(raw?.meals)
    ? raw.meals
    : Array.isArray(raw)
      ? raw
      : [];

  const meals = base
    .map((meal: any) => {
      const mealName = normalizeText(meal?.name) || normalizeText(meal?.title);
      const itemsRaw = Array.isArray(meal?.items) ? meal.items : [];
      const items = itemsRaw
        .map((it: any) => ({
          name: normalizeText(it?.name),
          amount: Number(it?.amount) > 0 ? Number(it.amount) : 1,
          unit: normalizeText(it?.unit) || 'adet',
          note: normalizeText(it?.note) || 'Gerekli malzeme',
        }))
        .filter((it: any) => it.name.length >= 2)
        .slice(0, 12);

      if (!mealName || !items.length) return null;
      return { name: mealName.slice(0, 80), items };
    })
    .filter((m: any) => !!m);

  if (!meals.length) return fallbackMeals(planText);
  return meals.slice(0, 6);
}

export async function generatePlannerAction(input: z.infer<typeof PlannerInputSchema>): Promise<PlannerResult> {
  const parsedInput = PlannerInputSchema.safeParse(input);
  if (!parsedInput.success) {
    return { ok: false, error: 'Lütfen geçerli bir plan girin.', meals: [], source: 'fallback' };
  }

  const planText = parsedInput.data.planText.trim();
  const apiKey = process.env.QWEN_API_KEY;
  if (!apiKey) {
    return { ok: false, error: 'Şef motoru ayarı eksik.', meals: fallbackMeals(planText), source: 'fallback' };
  }

  const systemPrompt = `Sen Makul Market için planlama şefisin.
Görevin: Kullanıcının yazdığı yemek hedefinden pratik bir plan çıkar.
Sadece JSON döndür, ekstra metin yazma.
JSON formatı:
{
  "meals": [
    {
      "name": "Yemek Adı",
      "items": [
        { "name": "malzeme", "amount": 1, "unit": "adet", "note": "kısa açıklama" }
      ]
    }
  ]
}
Kurallar:
- Türkçe yaz.
- 1-4 yemek üret.
- Her yemekte 3-8 malzeme olsun.
- Kullanıcı malzeme listesi girdiyse, buna uygun 1-2 anlamlı yemek oluştur.
- Alakasız malzeme ekleme.`;

  const userPrompt = `Kullanıcı planı: ${planText}`;

  let timeout: ReturnType<typeof setTimeout> | null = null;
  try {
    const baseModel = process.env.QWEN_MODEL?.trim() || 'qwen-plus';
    const modelsToTry = Array.from(new Set([baseModel, 'qwen-turbo']));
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
        // bir sonraki modeli dene
      } finally {
        if (timeout) {
          clearTimeout(timeout);
          timeout = null;
        }
      }
    }

    if (!data?.choices?.[0]?.message?.content) {
      const meals = fallbackMeals(planText);
      return { ok: false, error: 'Şef yanıtı alınamadı. Fallback plan kullanıldı.', meals, source: 'fallback' };
    }

    const content = data?.choices?.[0]?.message?.content;
    const raw = typeof content === 'string' ? JSON.parse(content) : content;
    const meals = normalizeMeals(raw, planText);
    const valid = PlannerResponseSchema.safeParse({ meals });
    if (!valid.success) {
      const fallback = fallbackMeals(planText);
      return { ok: false, error: 'Plan formatı geçersizdi. Fallback plan kullanıldı.', meals: fallback, source: 'fallback' };
    }

    return { ok: true, meals: valid.data.meals, source: 'qwen' };
  } catch {
    const meals = fallbackMeals(planText);
    return { ok: false, error: 'Plan üretiminde hata oluştu. Fallback plan kullanıldı.', meals, source: 'fallback' };
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
