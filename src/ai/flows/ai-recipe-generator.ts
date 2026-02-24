'use server';

import { z } from 'zod';
import { RECIPE_CATEGORIES } from '@/lib/data';

/**
 * @fileOverview Direct AI recipe generation using Fetch API (OpenAI compatible).
 * No Genkit/Google dependencies.
 */

// --- Zod Schemas ---
const RecipeIngredientSchema = z.object({
  productId: z.string(),
  reqAmount: z.number(),
  reqUnit: z.string(),
  note: z.string().max(50),
  substitutes: z.array(z.string()).optional()
});

const RecipeSchema = z.object({
  id: z.string(),
  title: z.string().max(70),
  prepTime: z.string().max(20),
  cookTime: z.string().max(20),
  baseServings: z.number().int().min(1).max(8),
  difficulty: z.enum(['Kolay', 'Orta', 'Zor', 'Pratik']),
  category: z.enum(RECIPE_CATEGORIES.map(c => c.id) as [string, ...string[]]),
  xpReward: z.number().int().min(50).max(200),
  isPremium: z.boolean(),
  image: z.string(),
  description: z.string().max(200),
  ingredients: z.array(RecipeIngredientSchema).min(2).max(10),
  steps: z.array(z.string().max(300)).min(3).max(8)
});

const GenerateRecipeInputSchema = z.object({
  userPrompt: z.string(),
  pantryProductIds: z.array(z.string()).optional(),
  productsJson: z.string()
});

export type GenerateRecipeInput = z.infer<typeof GenerateRecipeInputSchema>;
export type GenerateRecipeOutput = z.infer<typeof RecipeSchema>;

type AvailableProduct = { id: string; name: string };

const RECIPE_CATEGORY_IDS = RECIPE_CATEGORIES.map((c) => c.id);
const DEFAULT_CATEGORY = RECIPE_CATEGORY_IDS[0] || 'ana-yemek';
const INGREDIENT_ALIASES: Record<string, string[]> = {
  pirinc: ['pirinc', 'pilavlik', 'baldo', 'jasmin', 'basmati'],
  pilav: ['pilav', 'pirinc', 'sehriye', 'arpa sehriye', 'bulgur'],
  yogurt: ['yogurt', 'suzme yogurt', 'ayran'],
  brokoli: ['brokoli'],
  domates: ['domates', 'salca', 'domates salcasi'],
  tavuk: ['tavuk', 'but', 'gogus'],
  sogan: ['sogan'],
  sarimsak: ['sarimsak'],
  makarna: ['makarna', 'spagetti', 'penne'],
  corba: ['corba', 'mercimek', 'sehriye'],
};

function clampNumber(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function toText(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number') return String(value);
  return fallback;
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replaceAll('ı', 'i')
    .replaceAll('ö', 'o')
    .replaceAll('ü', 'u')
    .replaceAll('ş', 's')
    .replaceAll('ç', 'c')
    .replaceAll('ğ', 'g');
}

function expandPromptTokens(prompt: string): string[] {
  const baseTokens = toSlug(prompt).split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
  const expanded = new Set(baseTokens);

  Object.entries(INGREDIENT_ALIASES).forEach(([key, list]) => {
    if (baseTokens.includes(key) || list.some((l) => baseTokens.includes(l))) {
      expanded.add(key);
      list.forEach((item) => expanded.add(item));
    }
  });

  return Array.from(expanded);
}

function normalizeTime(value: unknown, fallback: string): string {
  const raw = toText(value);
  if (!raw) return fallback;
  const num = Number(raw.replace(/[^\d]/g, ''));
  if (Number.isFinite(num) && num > 0) {
    if (raw.toLowerCase().includes('saat')) return `${num} saat`;
    return `${num} dk`;
  }
  if (raw.length <= 20) return raw;
  return fallback;
}

function parseAvailableProducts(productsJson: string): AvailableProduct[] {
  try {
    const parsed = JSON.parse(productsJson);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((p) => ({ id: toText((p as any)?.id), name: toText((p as any)?.name) }))
      .filter((p) => !!p.id && !!p.name);
  } catch {
    return [];
  }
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

function normalizeRecipeUnit(rawUnit: unknown): 'adet' | 'kg' | 'g' | 'L' | 'ml' {
  const u = toSlug(toText(rawUnit, 'adet'));
  if (['kg', 'kilo', 'kilogram'].includes(u)) return 'kg';
  if (['g', 'gr', 'gram'].includes(u)) return 'g';
  if (['l', 'lt', 'litre', 'liter'].includes(u)) return 'L';
  if (['ml', 'mililitre', 'milliliter'].includes(u)) return 'ml';
  return 'adet';
}

function normalizeAmountByUnit(amountRaw: number, unit: 'adet' | 'kg' | 'g' | 'L' | 'ml'): number {
  const amount = Number.isFinite(amountRaw) ? amountRaw : 1;
  if (unit === 'adet') return clampNumber(Math.round(amount), 1, 20);
  if (unit === 'kg') return Number(clampNumber(amount, 0.05, 3).toFixed(3));
  if (unit === 'g') return Number(clampNumber(amount, 20, 3000).toFixed(0));
  if (unit === 'L') return Number(clampNumber(amount, 0.1, 5).toFixed(2));
  return Number(clampNumber(amount, 50, 5000).toFixed(0)); // ml
}

function extractJsonObject(content: unknown): any {
  if (typeof content === 'object' && content !== null) return content;
  const raw = toText(content);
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
      return JSON.parse(maybeJson);
    }
  }
  return {};
}

function pickCategory(rawCategory: unknown): string {
  const direct = toText(rawCategory);
  if (RECIPE_CATEGORY_IDS.includes(direct)) return direct;
  const s = toSlug(direct);
  if (s.includes('corba')) return 'corba';
  if (s.includes('ana')) return 'ana-yemek';
  if (s.includes('kahvalti')) return 'kahvaltilik';
  if (s.includes('salata')) return 'salata';
  if (s.includes('tatli')) return 'tatli';
  if (s.includes('icecek')) return 'icecek';
  if (s.includes('atistirmalik')) return 'atistirmalik';
  return DEFAULT_CATEGORY;
}

function pickDifficulty(raw: unknown): 'Kolay' | 'Orta' | 'Zor' | 'Pratik' {
  const value = toSlug(toText(raw));
  if (value.includes('zor')) return 'Zor';
  if (value.includes('orta')) return 'Orta';
  if (value.includes('pratik')) return 'Pratik';
  return 'Kolay';
}

function normalizeRecipe(rawRecipe: any, prompt: string, availableProducts: AvailableProduct[]): GenerateRecipeOutput {
  const productsById = new Set(availableProducts.map((p) => p.id));
  const promptAwareIds = pickPromptAwareProducts(prompt, availableProducts, 5);
  let promptFallbackCursor = 0;

  const findProductIdByName = (candidate: string): string | null => {
    const key = toSlug(candidate);
    if (!key) return null;
    const exact = availableProducts.find((p) => toSlug(p.name) === key);
    if (exact) return exact.id;
    const fuzzy = availableProducts.find((p) => toSlug(p.name).includes(key) || key.includes(toSlug(p.name)));
    return fuzzy ? fuzzy.id : null;
  };

  const pickProductId = (candidate: unknown, fallbackIndex = 0): string => {
    const maybeId = toText(candidate);
    if (maybeId && productsById.has(maybeId)) return maybeId;
    const byName = findProductIdByName(maybeId);
    if (byName) return byName;
    const promptAware = promptAwareIds[promptFallbackCursor % Math.max(1, promptAwareIds.length)];
    promptFallbackCursor += 1;
    if (promptAware) return promptAware;
    return availableProducts[fallbackIndex % Math.max(1, availableProducts.length)]?.id || 'p1';
  };

  const rawIngredients = Array.isArray(rawRecipe?.ingredients) ? rawRecipe.ingredients : [];
  const normalizedIngredients = rawIngredients
    .map((ing: any, idx: number) => {
      const candidateProduct = ing?.productId ?? ing?.product_id ?? ing?.id ?? ing?.productName ?? ing?.name;
      const productId = pickProductId(candidateProduct, idx);
      const reqAmountRaw = Number(ing?.reqAmount ?? ing?.amount ?? 1);
      const reqUnit = normalizeRecipeUnit(ing?.reqUnit ?? ing?.unit ?? 'adet');
      const reqAmount = normalizeAmountByUnit(reqAmountRaw, reqUnit);
      const note = (toText(ing?.note, 'Gerekli malzeme').slice(0, 50) || 'Gerekli malzeme');
      const substitutes = Array.isArray(ing?.substitutes)
        ? ing.substitutes
            .map((v: unknown) => pickProductId(v, idx + 1))
            .filter((v: string) => v && v !== productId)
            .slice(0, 3)
        : undefined;

      return { productId, reqAmount, reqUnit, note, substitutes };
    })
    .filter((v: { productId: string }) => !!v.productId);

  while (normalizedIngredients.length < 2 && availableProducts.length > 0) {
    const idx = normalizedIngredients.length;
    normalizedIngredients.push({
      productId: availableProducts[idx % availableProducts.length].id,
      reqAmount: 1,
      reqUnit: 'adet',
      note: 'Gerekli malzeme',
    });
  }

  const rawSteps = Array.isArray(rawRecipe?.steps)
    ? rawRecipe.steps
    : Array.isArray(rawRecipe?.instructions)
      ? rawRecipe.instructions
      : [];
  const normalizedSteps = rawSteps
    .map((s: unknown) => toText(s))
    .filter(Boolean)
    .map((s: string) => s.slice(0, 300));

  if (normalizedSteps.length < 3) {
    normalizedSteps.splice(0, normalizedSteps.length, ...[
      'Malzemeleri hazırlayıp doğrayın.',
      'Tarifi uygun ısıda adım adım pişirin.',
      'Sıcak servis edin.',
    ]);
  }

  const baseServings = clampNumber(Number(rawRecipe?.baseServings) || 2, 1, 8);
  const xpReward = clampNumber(Math.round(Number(rawRecipe?.xpReward) || 90), 50, 200);
  const titlePrompt = toText(prompt).slice(0, 40);
  const title = toText(rawRecipe?.title, titlePrompt ? `${titlePrompt} Tarifi` : 'Özel Tarif').slice(0, 70);
  const description = toText(rawRecipe?.description, 'Lezzetli ve pratik bir tarif önerisi.').slice(0, 200);
  const image = pickProductId(rawRecipe?.image ?? normalizedIngredients[0]?.productId, 0);

  const normalized = {
    id: toText(rawRecipe?.id).startsWith('ai-') ? toText(rawRecipe?.id) : `ai-${Date.now()}`,
    title,
    prepTime: normalizeTime(rawRecipe?.prepTime, '15 dk'),
    cookTime: normalizeTime(rawRecipe?.cookTime, '25 dk'),
    baseServings,
    difficulty: pickDifficulty(rawRecipe?.difficulty),
    category: pickCategory(rawRecipe?.category),
    xpReward,
    isPremium: false,
    image,
    description,
    ingredients: normalizedIngredients.slice(0, 10),
    steps: normalizedSteps.slice(0, 8),
  };

  return RecipeSchema.parse(normalized);
}

function buildFallbackRecipe(prompt: string, availableProducts: AvailableProduct[]): GenerateRecipeOutput {
  const pickedProductIds = pickPromptAwareProducts(prompt, availableProducts, 3);
  const pick = (idx: number) => pickedProductIds[idx % pickedProductIds.length] || 'p1';
  const cleanedPrompt = toText(prompt, 'Özel').slice(0, 40).trim();
  const slugPrompt = toSlug(cleanedPrompt);
  const inferredCategory = slugPrompt.includes('corba') ? 'corba' : DEFAULT_CATEGORY;
  const fallback = {
    id: `ai-${Date.now()}`,
    title: `${cleanedPrompt || 'Pratik'} Tarifi`,
    prepTime: '12 dk',
    cookTime: '20 dk',
    baseServings: 2,
    difficulty: 'Kolay' as const,
    category: inferredCategory,
    xpReward: 80,
    isPremium: false,
    image: pick(0),
    description: 'Ev mutfağında kolayca uygulanabilen, pratik ve dengeli bir tarif önerisi.',
    ingredients: [
      { productId: pick(0), reqAmount: 1, reqUnit: 'adet', note: 'Ana malzeme' },
      { productId: pick(1), reqAmount: 1, reqUnit: 'adet', note: 'Destekleyici malzeme' },
      { productId: pick(2), reqAmount: 1, reqUnit: 'adet', note: 'Aroma için' },
    ],
    steps: [
      'Malzemeleri yıkayıp doğrayın, pişirmeye hazır hale getirin.',
      'Uygun bir tencerede veya tavada ana malzemeleri orta ateşte pişirin.',
      'Baharat ve yardımcı malzemeleri ekleyip kıvam alana kadar karıştırın.',
      'Sıcak olarak servis edin.',
    ],
  };

  return RecipeSchema.parse(fallback);
}

function extractRecipeCandidates(raw: any): any[] {
  if (!raw || typeof raw !== 'object') return [];
  if (Array.isArray(raw?.candidates)) return raw.candidates;
  if (Array.isArray(raw?.recipes)) return raw.recipes;
  if (Array.isArray(raw)) return raw;
  if (raw?.title || raw?.ingredients || raw?.steps) return [raw];
  return [];
}

function scoreRecipeCandidate(
  recipe: GenerateRecipeOutput,
  userPrompt: string,
  pantryProductIds: string[] | undefined,
  productsById: Map<string, string>
): number {
  const promptTokens = toSlug(userPrompt)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);
  const ingredientNames = recipe.ingredients
    .map((ing) => productsById.get(ing.productId) || '')
    .join(' ');
  const titleAndDesc = toSlug(`${recipe.title} ${recipe.description} ${ingredientNames}`);
  const tokenMatches = promptTokens.filter((t) => titleAndDesc.includes(t)).length;
  const tokenMatchScore = tokenMatches * 10;
  const tokenMissPenalty = Math.max(0, promptTokens.length - tokenMatches) * 4;

  const pantrySet = new Set(pantryProductIds || []);
  const pantryUsageScore = recipe.ingredients.reduce(
    (sum, ing) => sum + (pantrySet.has(ing.productId) ? 5 : 0),
    0
  );

  const stepQualityScore = clampNumber(recipe.steps.length, 3, 8) * 3;
  const ingredientQualityScore = clampNumber(recipe.ingredients.length, 2, 10) * 2;
  const difficultyBonus = recipe.difficulty === 'Kolay' || recipe.difficulty === 'Pratik' ? 8 : 3;

  return tokenMatchScore + pantryUsageScore + stepQualityScore + ingredientQualityScore + difficultyBonus - tokenMissPenalty;
}

function buildAutoChefBrief(userPrompt: string): string {
  const p = toSlug(userPrompt);
  const tags: string[] = [];
  const constraints: string[] = [];

  if (/\bfit|diyet|hafif|saglikli|protein\b/.test(p)) {
    tags.push('fit');
    constraints.push('Daha hafif, protein dengesi güçlü ve yağ/sos miktarı kontrollü tarifler tercih et.');
  }
  if (/\bhizli|pratik|kolay|az malzeme|10 dk|15 dk|20 dk\b/.test(p)) {
    tags.push('pratik');
    constraints.push('Hazırlaması kısa, adımları net ve mutfak ekipmanı az olan bir çözüm üret.');
  }
  if (/\bbutce|ucuz|ekonomik|hesapli|uygun\b/.test(p)) {
    tags.push('ekonomik');
    constraints.push('Maliyet odaklı ol; ulaşılabilir malzemelerle ekonomik alternatifler kullan.');
  }
  if (/\bacili|baharatli|spicy\b/.test(p)) {
    tags.push('baharatli');
    constraints.push('Baharat katmanını dengeli kur, acıyı adımlarda kontrollü artır.');
  }
  if (/\bitalyan|italian|pasta|risotto\b/.test(p)) tags.push('italyan');
  if (/\basya|asian|ramen|wok|sushi\b/.test(p)) tags.push('asya');
  if (/\bmeksika|mexican|taco|burrito\b/.test(p)) tags.push('meksika');
  if (/\bfransiz|french\b/.test(p)) tags.push('fransiz');
  if (/\bturk|turk|anadolu|osmanli\b/.test(p)) tags.push('turk');

  const cuisineHint = tags.filter(t => ['italyan', 'asya', 'meksika', 'fransiz', 'turk'].includes(t));
  const cuisineLine = cuisineHint.length
    ? `Öncelikli mutfak stili: ${cuisineHint.join(', ')}.`
    : 'Mutfak stilini kullanıcı niyetine göre seç; gerekirse yaratıcı füzyon yaklaşımı kullan.';

  const constraintsLine = constraints.length
    ? constraints.map((c) => `- ${c}`).join('\n')
    : '- Lezzet odaklı ama uygulanabilir, ev mutfağına uygun dengeli bir çözüm üret.';

  return `AUTO-CHEF BRIEF
Niyet etiketleri: ${tags.length ? tags.join(', ') : 'genel'}
${cuisineLine}
Kısıt/öncelikler:
${constraintsLine}
Yaratıcılık:
- En az bir aday tarifte kullanıcıya yeni bir lezzet dokunuşu sun (sos, teknik, servis önerisi).
- Ancak adımlar gerçekçi ve uygulanabilir kalsın.`;
}

function pickPromptAwareProducts(prompt: string, availableProducts: AvailableProduct[], max = 3): string[] {
  const tokens = expandPromptTokens(prompt);
  if (!tokens.length) return availableProducts.slice(0, max).map((p) => p.id);

  const scored = availableProducts
    .map((p) => {
      const name = toSlug(p.name);
      const score = tokens.reduce((sum, t) => sum + (name.includes(t) ? 1 : 0), 0);
      return { id: p.id, score };
    })
    .sort((a, b) => b.score - a.score);

  const picked = scored.filter((s) => s.score > 0).slice(0, max).map((s) => s.id);
  if (picked.length >= 2) return picked;
  return Array.from(new Set([...picked, ...availableProducts.slice(0, max).map((p) => p.id)])).slice(0, max);
}

export async function generateRecipe(input: GenerateRecipeInput): Promise<GenerateRecipeOutput> {
  const validatedInput = GenerateRecipeInputSchema.parse(input);
  const availableProducts = parseAvailableProducts(validatedInput.productsJson);
  const productsById = new Map(availableProducts.map((p) => [p.id, p.name] as const));
  if (!availableProducts.length) {
    throw new Error('Ürün verisi bulunamadı. Lütfen sayfayı yenileyip tekrar deneyin.');
  }

  const recipeCategoriesForAI = RECIPE_CATEGORIES.map(c => ({ id: c.id, name: c.name }));
  const recipeCategoriesJson = JSON.stringify(recipeCategoriesForAI);

  let pantryProductsList = 'None';
  if (validatedInput.pantryProductIds && validatedInput.pantryProductIds.length > 0) {
    try {
      const pantryProductNames = validatedInput.pantryProductIds
        .map(pId => availableProducts.find(p => p.id === pId)?.name)
        .filter(name => !!name);

      if (pantryProductNames.length > 0) {
        pantryProductsList = pantryProductNames.join(', ');
      }
    } catch (e) {
      console.error("Error parsing productsJson for pantry list:", e);
    }
  }

  const systemPrompt = `Sen Makul Market için çalışan uzman bir şef ve diyetisyen asistanısın.

SADECE yemek tarifi üretirsin. Konu dışına çıkma.
Yanıtın SADECE JSON olmalı, ekstra açıklama/metin ekleme.

TÜRKÇE KALİTE KURALLARI:
- Tüm metinler doğal, akıcı ve doğru Türkçe olmalı.
- Bozuk karakter, İngilizce karışımı, anlamsız ifade üretme.
- Başlık kısa ve anlaşılır olsun (en fazla 70 karakter).
- Açıklama 1 cümle, net ve iştah açıcı olsun.
- Adımlar emir kipinde, net ve uygulanabilir olsun.
- Adımlarda gerçekçi süre/sıra mantığı kur.
- Ölçü birimlerini Türkçe yaz (adet, gram, kilogram, mililitre, litre).
- "title", "description", "steps" alanlarında yabancı dil kullanma.
- Markaya, reklama, emojiye veya gereksiz süslü ifadeye yer verme.
- Kullanıcı isteği belirsizse Türkiye'de yaygın ev mutfağına uygun, maliyet/uygulanabilirlik dengeli bir tarif üret.

ŞEF UYARLAMA KURALLARI:
- Kullanıcı yalnızca yemek adı yazsa bile (ör: "şnitzel", "ramen", "pad thai", "taco") tarif üret.
- Kullanıcı malzeme odaklı yazsa (ör: "evde tavuk ve mantar var"), buna göre tarif üret.
- Dünya mutfaklarını destekle: Türk, İtalyan, Fransız, Asya, Meksika, Ortadoğu vb.
- Kullanıcının istediği yemeğin orijinal malzemesi listede yoksa, markette bulunan en yakın alternatifi kullan.
- İkame yaptığında ingredient.note alanında kısa ve net belirt (ör: "Orijinali parmesan, yerine eski kaşar").
- Tarif uygulanabilir olmalı: ev mutfağında yapılabilecek, adımları gerçekçi.

VERİ KURALLARI:
- "category" sadece verilen kategorilerden biri olmalı.
- "image" ve her ingredient içindeki "productId", sadece Available Products listesinden seçilmeli.
- "reqAmount" pozitif sayı olmalı.
- "reqUnit" değerleri tutarlı olmalı (adet, kg, g, L, ml vb.).
- "baseServings" 1-8 arasında olmalı.
- "difficulty" sadece: Kolay | Orta | Zor | Pratik.
- "xpReward" 50-200 aralığında tamsayı.
- "isPremium" her zaman false.
- "id" alanı "ai-" ile başlamalı.

CHEF ENGINE V1 ÇIKTI FORMATI (zorunlu):
{
  "candidates": [
    {
      "id": "ai-unique-id",
      "title": "Tarif Adı",
      "prepTime": "15 dk",
      "cookTime": "25 dk",
      "baseServings": 2,
      "difficulty": "Kolay",
      "category": "ana-yemek",
      "xpReward": 100,
      "isPremium": false,
      "image": "product-id",
      "description": "Kısa tarif açıklaması.",
      "ingredients": [
        { "productId": "id", "reqAmount": 2, "reqUnit": "adet", "note": "isteğe bağlı kısa not" }
      ],
      "steps": ["Adım 1", "Adım 2", "Adım 3"]
    }
  ],
  "engine": "chef-v1"
}

KURAL:
- Mümkünse 3 farklı aday üret.
- Kullanıcı birden fazla yemek niyeti yazdıysa (ör. "şnitzel pilav domates"), en az 2 aday üret.
- Adaylar birbirinin aynısı olmasın.

Available Products: ${validatedInput.productsJson}
Available Categories: ${recipeCategoriesJson}
User Pantry: ${pantryProductsList}`;

  const userPrompt = `Kullanıcı isteği: ${validatedInput.userPrompt}
${buildAutoChefBrief(validatedInput.userPrompt)}
Türkçe, uygulanabilir ve kaliteli şekilde 2-3 aday tarif üret.
Yanıtı yalnızca JSON olarak ver.`;

  let timeout: ReturnType<typeof setTimeout> | null = null;
  try {
    const modelsToTry = getQwenModelList();
    let data: any = null;
    let lastError: Error | null = null;

    for (const model of modelsToTry) {
      const controller = new AbortController();
      timeout = setTimeout(() => controller.abort(), 11000);
      try {
        const response = await fetch('https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.QWEN_API_KEY}`
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt }
            ],
            temperature: 0.6,
            response_format: { type: 'json_object' }
          }),
          signal: controller.signal,
        });
        clearTimeout(timeout);
        timeout = null;

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`AI API error (${model}): ${response.status} ${errorText || response.statusText}`);
        }

        data = await response.json();
        if (data?.choices?.[0]?.message?.content) {
          break;
        }
      } catch (err) {
        lastError = err instanceof Error ? err : new Error('AI çağrısı başarısız');
      } finally {
        if (timeout) {
          clearTimeout(timeout);
          timeout = null;
        }
      }
    }

    if (!data?.choices?.[0]?.message?.content) {
      throw lastError || new Error('AI uygun bir yanıt döndürmedi');
    }

    const rawResponse = extractJsonObject(data?.choices?.[0]?.message?.content);
    const rawCandidates = extractRecipeCandidates(rawResponse);

    const normalizedCandidates = rawCandidates
      .map((raw) => {
        try {
          return normalizeRecipe(raw, validatedInput.userPrompt, availableProducts);
        } catch {
          return null;
        }
      })
      .filter((v): v is GenerateRecipeOutput => !!v);

    // Eğer model candidates formatını bozarsa tek obje olarak da normalize etmeyi dene.
    if (!normalizedCandidates.length) {
      try {
        const single = normalizeRecipe(rawResponse, validatedInput.userPrompt, availableProducts);
        normalizedCandidates.push(single);
      } catch {
        return buildFallbackRecipe(validatedInput.userPrompt, availableProducts);
      }
    }

    const dedupedCandidates: GenerateRecipeOutput[] = [];
    const titleSet = new Set<string>();
    normalizedCandidates.forEach((candidate) => {
      const key = toSlug(candidate.title);
      if (!titleSet.has(key)) {
        titleSet.add(key);
        dedupedCandidates.push(candidate);
      }
    });

    const scored = dedupedCandidates
      .map((candidate) => ({
        candidate,
        score: scoreRecipeCandidate(candidate, validatedInput.userPrompt, validatedInput.pantryProductIds, productsById),
      }))
      .sort((a, b) => b.score - a.score);

    const best = scored[0]?.candidate;
    const bestScore = scored[0]?.score ?? -999;
    if (bestScore < 8) {
      return buildFallbackRecipe(validatedInput.userPrompt, availableProducts);
    }

    return best || buildFallbackRecipe(validatedInput.userPrompt, availableProducts);

  } catch (error) {
    console.error("AI Generation Error:", error);
    if (error instanceof z.ZodError) {
      console.error("Zod Validation Error:", error.issues);
      return buildFallbackRecipe(validatedInput.userPrompt, availableProducts);
    }
    // Model/API geçici hata verse bile tarif akışını kırmamak için yerel fallback döndür.
    return buildFallbackRecipe(validatedInput.userPrompt, availableProducts);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
