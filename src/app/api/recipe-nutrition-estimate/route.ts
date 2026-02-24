import { NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '@/lib/supabase-admin';
import { callQwenJson } from '@/lib/qwen-client';
import { inferNutritionFromName, toNutritionKey } from '@/lib/product-utils';

type RequestItem = { name?: string; nameKey?: string };

export async function POST(request: Request) {
  const supabaseAdmin = getSupabaseAdminClient();
  if (!supabaseAdmin) {
    return NextResponse.json({ error: 'Supabase admin client unavailable' }, { status: 500 });
  }

  let items: RequestItem[] = [];
  try {
    const body = await request.json();
    items = Array.isArray(body?.items) ? body.items : [];
  } catch {
    items = [];
  }

  const normalized = items
    .map((it) => {
      const name = String(it?.name || '').trim();
      const nameKey = String(it?.nameKey || '').trim() || toNutritionKey(name);
      return { name, nameKey };
    })
    .filter((it) => it.name.length >= 2 && it.nameKey.length >= 2)
    .slice(0, 24);

  if (!normalized.length) {
    return NextResponse.json({ success: false, error: 'No valid items' }, { status: 400 });
  }

  const keyList = normalized.map((it) => it.nameKey);
  const existingResp = await supabaseAdmin
    .from('nutrition_cache')
    .select('name_key, kcal, protein, carbs, fat, source, confidence')
    .in('name_key', keyList);

  const existingMap = new Map<string, any>();
  (existingResp.data || []).forEach((row: any) => {
    if (row?.name_key) existingMap.set(row.name_key, row);
  });

  const missing = normalized.filter((it) => !existingMap.has(it.nameKey));

  const upsertRows: Array<{
    name_key: string;
    display_name: string;
    kcal: number;
    protein: number;
    carbs: number;
    fat: number;
    source: 'ai_estimate' | 'rule';
    confidence: number;
    updated_at: string;
  }> = [];

  if (missing.length) {
    const prompt = `Aşağıdaki malzemeler için yaklaşık besin değerlerini JSON olarak ver.
Kurallar:
- Değerler 100g/100ml bazında olsun.
- Sadece JSON dön.
- Format:
{
  "items": [
    {"name":"...", "kcal":0, "protein":0, "carbs":0, "fat":0, "confidence":0.0}
  ]
}
Malzemeler: ${JSON.stringify(missing.map((m) => m.name))}`;

    const qwenResult = await callQwenJson({
      systemPrompt: 'Sen bir gıda veri uzmanısın. Sadece JSON formatında yanıt ver.',
      userPrompt: prompt,
      temperature: 0.2,
      timeoutMs: 9000,
      tag: 'recipe-nutrition-estimate',
    });

    const parsedItems = qwenResult.ok && Array.isArray(qwenResult.parsed?.items) ? qwenResult.parsed.items : [];
    const nowIso = new Date().toISOString();

    const aiMap = new Map<string, any>();
    parsedItems.forEach((it: any) => {
      const name = String(it?.name || '').trim();
      const key = toNutritionKey(name);
      if (!key) return;
      aiMap.set(key, it);
    });

    for (const m of missing) {
      const ai = aiMap.get(m.nameKey);
      if (ai) {
        upsertRows.push({
          name_key: m.nameKey,
          display_name: m.name,
          kcal: Math.max(0, Number(ai?.kcal) || 0),
          protein: Math.max(0, Number(ai?.protein) || 0),
          carbs: Math.max(0, Number(ai?.carbs) || 0),
          fat: Math.max(0, Number(ai?.fat) || 0),
          source: 'ai_estimate',
          confidence: Math.min(1, Math.max(0, Number(ai?.confidence) || 0.72)),
          updated_at: nowIso,
        });
        continue;
      }

      const inferred = inferNutritionFromName(m.name);
      if (!inferred) continue;
      upsertRows.push({
        name_key: m.nameKey,
        display_name: m.name,
        kcal: inferred.kcal,
        protein: inferred.protein,
        carbs: inferred.carbs,
        fat: inferred.fat,
        source: 'rule',
        confidence: 0.9,
        updated_at: nowIso,
      });
    }
  }

  if (upsertRows.length) {
    await supabaseAdmin.from('nutrition_cache').upsert(upsertRows, { onConflict: 'name_key' });
  }

  const finalResp = await supabaseAdmin
    .from('nutrition_cache')
    .select('name_key, kcal, protein, carbs, fat, source, confidence')
    .in('name_key', keyList);

  return NextResponse.json({
    success: true,
    count: (finalResp.data || []).length,
    rows: finalResp.data || [],
  });
}

