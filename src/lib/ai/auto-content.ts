// src/lib/ai/auto-content.ts
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Ürün fotoğrafı için alternatif kaynaklar
export async function findProductImage(productName: string): Promise<string | null> {
  try {
    // Önce mevcut ürün görsellerini kontrol et
    const cleanName = productName.toLowerCase()
      .replace(/[^a-z0-9ğüşöçİĞÜŞÖÇ]/g, ' ')
      .trim()
      .split(' ')
      .slice(0, 2)
      .join(',');

    // Placeholder görsel kullan (gerçek entegrasyonda Unsplash API kullanılabilir)
    return `https://placehold.co/400x400/8EB69B/ffffff?text=${encodeURIComponent(cleanName.substring(0, 20))}`;
  } catch (error) {
    console.error('Fotoğraf arama hatası:', error);
    return null;
  }
}

// Ürün açıklaması için Qwen AI
export async function generateProductDescription(productName: string): Promise<string> {
  try {
    const { callQwenJson } = await import('@/lib/qwen-client');

    const result = await callQwenJson({
      systemPrompt: 'Sen bir pazarlama uzmanısın. Ürün açıklamalarını kısa, çekici ve bilgilendirici yap. Türkçe yaz.',
      userPrompt: `"${productName}" ürünü için 1 cümlelik, cazip bir açıklama yaz. Max 15 kelime.`,
      temperature: 0.7,
      timeoutMs: 10000,
      tag: 'product-description'
    });

    if (result.ok && result.parsed?.description) {
      return result.parsed.description;
    }

    return productName;
  } catch (error) {
    console.error('AI açıklama hatası:', error);
    return productName;
  }
}

// Kategoriye göre besin değeri tahmini
export function estimateNutrition(category: string): {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
} {
  const nutritionMap: Record<string, { calories: number; protein: number; carbs: number; fat: number }> = {
    'sut': { calories: 150, protein: 8, carbs: 12, fat: 8 },
    'sebze': { calories: 50, protein: 2, carbs: 10, fat: 0.5 },
    'meyve': { calories: 80, protein: 1, carbs: 20, fat: 0.3 },
    'ekmek': { calories: 250, protein: 8, carbs: 45, fat: 3 },
    'yumurta': { calories: 70, protein: 6, carbs: 0.5, fat: 5 },
    'tahil': { calories: 350, protein: 10, carbs: 70, fat: 2 },
    'yag': { calories: 900, protein: 0, carbs: 0, fat: 100 },
    'icecek': { calories: 150, protein: 0, carbs: 35, fat: 0 },
    'genel': { calories: 100, protein: 3, carbs: 15, fat: 3 }
  };

  return nutritionMap[category] || nutritionMap['genel'];
}

// Otomatik içerik zenginleştirme
export async function enrichProductData(product: any) {
  const enriched = { ...product };

  // Fotoğraf yoksa ekle
  if (!enriched.image_url) {
    enriched.image_url = await findProductImage(enriched.name);
  }

  // Besin değeri tahmini ekle
  if (!enriched.nutrition) {
    enriched.nutrition = estimateNutrition(enriched.category || 'genel');
  }

  return enriched;
}

// Veritabanındaki eksik içerikleri doldur
export async function enrichAllProducts() {
  console.log('🔄 Ürün içerik zenginleştirme başlatılıyor...');

  // Fotoğrafı olmayan ürünleri al
  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, category, image_url')
    .or('image_url.is.null,image_url.eq.');

  if (error) {
    console.error('Ürün alma hatası:', error);
    return;
  }

  console.log(`📦 ${products?.length || 0} ürün kontrol ediliyor...`);

  for (const product of products || []) {
    try {
      // Fotoğraf ekle
      const imageUrl = await findProductImage(product.name);

      // Besin değeri tahmini
      const nutrition = estimateNutrition(product.category || 'genel');

      // Güncelle
      await supabase
        .from('products')
        .update({
          image_url: imageUrl,
          nutrition: nutrition
        })
        .eq('id', product.id);

      console.log(`✅ ${product.name} zenginleştirildi`);
    } catch (e) {
      console.error(`❌ ${product.name} hatası:`, e);
    }
  }

  console.log('✅ İçerik zenginleştirme tamamlandı!');
}

// Batch içerik zenginleştirme (API için)
export async function enrichProductBatch(products: any[]): Promise<any[]> {
  const enrichedProducts = [];

  for (const product of products) {
    const enriched = await enrichProductData(product);
    enrichedProducts.push(enriched);
  }

  return enrichedProducts;
}
