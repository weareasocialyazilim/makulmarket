// src/app/api/ai/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { callQwenJson } from '@/lib/qwen-client';

// Desteklenen AI fonksiyonları
type AIAction = 'recipe' | 'budget-shopping' | 'product-description';

export async function POST(req: NextRequest) {
  try {
    const { action, query, budget, products }: {
      action: AIAction;
      query?: string;
      budget?: number;
      products?: string[];
    } = await req.json();

    if (!action) {
      return NextResponse.json({ error: 'Eksik parametre: action' }, { status: 400 });
    }

    let systemPrompt = 'Sen Makul Market\'in akıllı alışveriş asistanısın. Türkçe cevap ver, samimi ve yardımcı ol. JSON formatında cevap ver.';
    let userPrompt = '';

    switch (action) {
      case 'recipe':
        if (!query) {
          return NextResponse.json({ error: 'Tarif için bir malzeme veya fikir girin.' }, { status: 400 });
        }
        userPrompt = `Kullanıcının elinde şu malzemeler var veya şu tarifi istiyor: "${query}".
        Buna göre 3 adet pratik, günlük yemek tarifi öner. Her tarif için:
        - Tarif adı
        - Gerekli malzemeler (Makul Market'te bulunabilen)
        - Hazırlanma süresi
        - Kısa hazırlama adımları (max 4 adım)

        JSON formatında döndür:
        {
          "recipes": [
            {"name": "...", "ingredients": [...], "time": "...", "steps": [...]}
          ]
        }`;
        break;

      case 'budget-shopping':
        if (!budget || budget <= 0) {
          return NextResponse.json({ error: 'Geçerli bir bütçe girin (örn: 100).' }, { status: 400 });
        }
        userPrompt = `Kullanıcının bütçesi ${budget} TL.
        Buna göre dengeli, besleyici ve lezzetli bir alışveriş listesi oluştur.
        Listede şunlar olsun:
        - Sebze & meyve
        - Protein (et, tavuk, yumurta, baklagil)
        - Tahıl (makarna, pirinç, ekmek)
        - Süt ürünleri
        - Atıştırmalık (opsiyonel)

        Her kategori için 2-3 ürün öner ve yaklaşık fiyatlarını yaz.
        Toplam tutar ${budget} TL'yi geçmesin.

        JSON formatında döndür:
        {
          "categories": {
            "sebze_meyve": [{"name": "...", "price": ...}],
            "protein": [...],
            "tahil": [...],
            "sut": [...],
            "atistirmalik": [...]
          },
          "total": ...
        }`;
        break;

      case 'product-description':
        if (!query) {
          return NextResponse.json({ error: 'Ürün adı veya açıklaması girin.' }, { status: 400 });
        }
        systemPrompt = 'Sen bir pazarlama uzmanısın. Ürün açıklamalarını kısa, çekici ve bilgilendirici yap.';
        userPrompt = `"${query}" ürünü için 1 cümlelik, cazip bir açıklama yaz.
        Besin değeri, kullanım alanı veya avantajları vurgula. Max 15 kelime.

        JSON formatında döndür:
        {"description": "..."}`;
        break;

      default:
        return NextResponse.json({ error: 'Desteklenmeyen işlem.' }, { status: 400 });
    }

    // Qwen API çağrısı
    const result = await callQwenJson({
      systemPrompt,
      userPrompt,
      temperature: 0.7,
      timeoutMs: 15000,
      tag: action,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.errorMessage }, { status: 500 });
    }

    return NextResponse.json({ result: result.parsed });

  } catch (error) {
    console.error('AI isteği hatası:', error);
    return NextResponse.json({ error: 'AI servisinde hata oluştu.' }, { status: 500 });
  }
}
