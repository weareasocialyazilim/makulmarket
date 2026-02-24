import { NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '@/lib/supabase-admin';
import { buildDisplayName, toNutritionKey, inferNutritionFromName } from '@/lib/product-utils';

interface UnifiedProductResult {
  id: string;
  title: string;
  brand?: string;
  market: string;
  price: number;
  volume?: string;
  unitPrice?: string;
  imageUrl?: string;
  source: 'marketfiyati' | 'scraper';
}

const DISCOVERY_KEYWORDS = ['Süt', 'Ekmek', 'Yumurta', 'Peynir', 'Patates', 'Domates', 'Sıvı Yağ', 'Şeker', 'Çay', 'Makarna'];
const CORE_RECIPE_INGREDIENT_NAMES = [
  'Süt',
  'Yumurta',
  'Peynir',
  'Domates',
  'Tereyağı',
  'Zeytinyağı',
  'Çikolata',
  'Soğan',
  'Kıyma',
  'Tavuk',
  'Pirinç',
  'Makarna',
  'Domates Salçası',
  'Sarımsak',
  'Patates',
  'Tuz',
  'Yoğurt',
  'Et',
  'Un',
  'Şeker',
  'Salatalık',
  'Limon',
];

type NutritionResult = {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence?: number;
};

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

function extractJsonObject(content: unknown): any {
  if (typeof content === 'object' && content !== null) return content;
  const raw = typeof content === 'string' ? content.trim() : '';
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
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return {};
      }
    }
  }
  return {};
}

async function estimateNutritionWithAI(productNames: string[]): Promise<Map<string, NutritionResult>> {
  const map = new Map<string, NutritionResult>();
  const apiKey = process.env.QWEN_API_KEY;
  if (!apiKey || productNames.length === 0) return map;

  try {
    const uniqueNames = Array.from(new Set(productNames.map((n) => String(n || '').trim()).filter(Boolean)));
    const chunks: string[][] = [];
    for (let i = 0; i < uniqueNames.length; i += 12) {
      chunks.push(uniqueNames.slice(i, i + 12));
    }

    for (const chunk of chunks) {
      const prompt = `Aşağıdaki ürünler için yaklaşık besin değerlerini JSON olarak ver.
Kurallar:
- Değerler 100g/100ml bazında olsun (adet ürünlerde 1 adet ortalama kabul edebilirsin).
- Sadece JSON dön.
- Format:
{
  "items": [
    {"name":"...", "kcal":0, "protein":0, "carbs":0, "fat":0, "confidence":0.0}
  ]
}
Ürünler: ${JSON.stringify(chunk)}`;

      let parsed: any = null;
      const modelsToTry = getQwenModelList();
      for (const model of modelsToTry) {
        const response = await fetch('https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: 'Sen bir gıda veri uzmanısın. Yanıtın sadece JSON olmalı.' },
              { role: 'user', content: prompt },
            ],
            response_format: { type: 'json_object' },
          }),
        });

        if (!response.ok) continue;
        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content;
        if (!content) continue;
        parsed = extractJsonObject(content);
        if (Array.isArray(parsed?.items)) break;
      }

      if (!parsed || !Array.isArray(parsed?.items)) continue;
      const items = Array.isArray(parsed?.items) ? parsed.items : [];

      for (const item of items) {
        const name = String(item?.name || '').trim();
        if (!name) continue;
        const values = {
          kcal: Math.max(0, Number(item?.kcal) || 0),
          protein: Math.max(0, Number(item?.protein) || 0),
          carbs: Math.max(0, Number(item?.carbs) || 0),
          fat: Math.max(0, Number(item?.fat) || 0),
          confidence: Math.min(1, Math.max(0, Number(item?.confidence) || 0.72)),
        };
        map.set(toNutritionKey(name), values);
      }
    }
  } catch (err) {
    console.error('AI nutrition estimate failed:', err);
  }

  return map;
}

async function runSync(request: Request) {
  const requestUrl = new URL(request.url);
  const secret = requestUrl.searchParams.get('secret');

  if (process.env.NODE_ENV === 'production' && secret !== process.env.API_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabaseAdmin = getSupabaseAdminClient();
  if (!supabaseAdmin) {
    return NextResponse.json(
      {
        error:
          'SUPABASE admin client olusturulamadi. NEXT_PUBLIC_SUPABASE_URL/SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY gerekli.',
      },
      { status: 500 }
    );
  }

  try {
    const allDiscoveryProducts: UnifiedProductResult[] = [];
    const apiBaseUrl = process.env.API_BASE_URL || requestUrl.origin;

    for (const q of DISCOVERY_KEYWORDS) {
      try {
        const res = await fetch(`${apiBaseUrl}/api/market-search?q=${encodeURIComponent(q)}`, {
          cache: 'no-store',
        });

        if (!res.ok) {
          console.error(`Discovery keyword failed: ${q}, status=${res.status}`);
          continue;
        }

        const data = await res.json();
        if (data.results && data.results.length > 0) {
          // Keyword başına daha fazla gerçek ürün alıp discovery kapsamını genişlet.
          allDiscoveryProducts.push(...data.results.slice(0, 12));
        }
      } catch (err) {
        console.error(`Error syncing keyword ${q}:`, err);
      }
    }

    if (allDiscoveryProducts.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'No products found to sync',
      });
    }

    const syncTime = new Date().toISOString();

    // Prevent duplicate primary keys in the same upsert payload.
    // Same product id can be collected under multiple keywords.
    const dedupedById = new Map<string, UnifiedProductResult>();
    for (const product of allDiscoveryProducts) {
      const existing = dedupedById.get(product.id);
      if (!existing || product.price < existing.price) {
        dedupedById.set(product.id, product);
      }
    }

    const dedupedProducts = Array.from(dedupedById.values());
    const supabaseData = dedupedProducts.map((p) => ({
      id: p.id,
      title: p.title,
      brand: p.brand,
      market: p.market,
      price: p.price,
      volume: p.volume,
      unit_price: p.unitPrice,
      image_url: p.imageUrl,
      source: p.source,
      synced_at: syncTime,
    }));

    const { error: upsertError } = await supabaseAdmin
      .from('discovery_products')
      .upsert(supabaseData, { onConflict: 'id' });

    if (upsertError) {
      throw upsertError;
    }

    // Nutrition cache enrichment (best effort, should not break sync)
    let nutritionUpsertCount = 0;
    try {
      const nutritionRows: Array<{
        name_key: string;
        display_name: string;
        kcal: number;
        protein: number;
        carbs: number;
        fat: number;
        source: 'rule' | 'ai' | 'ai_estimate';
        confidence: number;
        updated_at: string;
      }> = [];

      const aiCandidates: string[] = [];
      const displayNameByKey = new Map<string, string>();

      for (const p of dedupedProducts) {
        const displayName = buildDisplayName(p.brand, p.title);
        const nameKey = toNutritionKey(displayName);
        if (!nameKey) continue;
        displayNameByKey.set(nameKey, displayName);
        aiCandidates.push(displayName);
      }
      for (const coreName of CORE_RECIPE_INGREDIENT_NAMES) {
        const nameKey = toNutritionKey(coreName);
        if (!nameKey) continue;
        displayNameByKey.set(nameKey, coreName);
        aiCandidates.push(coreName);
      }

      const aiMap = await estimateNutritionWithAI(aiCandidates);
      for (const [nameKey, aiNutrition] of aiMap.entries()) {
        if (!(aiNutrition.kcal > 0 || aiNutrition.protein > 0 || aiNutrition.carbs > 0 || aiNutrition.fat > 0)) continue;
        nutritionRows.push({
          name_key: nameKey,
          display_name: displayNameByKey.get(nameKey) || nameKey,
          kcal: aiNutrition.kcal,
          protein: aiNutrition.protein,
          carbs: aiNutrition.carbs,
          fat: aiNutrition.fat,
          source: 'ai_estimate',
          confidence: aiNutrition.confidence ?? 0.65,
          updated_at: syncTime,
        });
      }

      // Eğer AI bazı çekirdek malzemeleri dönmediyse, rule tabanlı güvenli fallback ile cache'i tamamla.
      for (const coreName of CORE_RECIPE_INGREDIENT_NAMES) {
        const nameKey = toNutritionKey(coreName);
        if (!nameKey) continue;
        const alreadyExists = nutritionRows.some((row) => row.name_key === nameKey);
        if (alreadyExists) continue;

        const inferred = inferNutritionFromName(coreName);
        if (!inferred) continue;
        nutritionRows.push({
          name_key: nameKey,
          display_name: coreName,
          kcal: inferred.kcal,
          protein: inferred.protein,
          carbs: inferred.carbs,
          fat: inferred.fat,
          source: 'rule',
          confidence: 0.95,
          updated_at: syncTime,
        });
      }

      if (nutritionRows.length > 0) {
        const uniqueNutritionRows = Array.from(
          nutritionRows.reduce((acc, item) => acc.set(item.name_key, item), new Map())
            .values()
        );

        const { error: nutritionError } = await supabaseAdmin
          .from('nutrition_cache')
          .upsert(uniqueNutritionRows, { onConflict: 'name_key' });

        if (!nutritionError) {
          nutritionUpsertCount = uniqueNutritionRows.length;
        } else {
          console.error('Nutrition cache upsert failed:', nutritionError);
        }
      }
    } catch (nutritionErr) {
      console.error('Nutrition enrichment failed:', nutritionErr);
    }

    return NextResponse.json({
      success: true,
      count: dedupedProducts.length,
      rawCount: allDiscoveryProducts.length,
      uniqueCount: dedupedProducts.length,
      nutritionUpsertCount,
      syncedAt: syncTime,
      apiBaseUrlUsed: apiBaseUrl,
    });
  } catch (error) {
    console.error('Sync Discovery Error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: 'Sync failed', detail: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return runSync(request);
}

export async function POST(request: Request) {
  return runSync(request);
}
