// scripts/enrich-content.mjs
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Basit fotoğraf URL oluştur
function getPlaceholderImage(productName) {
  const clean = productName.toLowerCase()
    .replace(/[^a-z0-9ğüşöç]/g, '')
    .substring(0, 15);
  return `https://placehold.co/400x400/8EB69B/ffffff?text=${encodeURIComponent(clean)}`;
}

// Kategoriye göre besin değeri tahmini
function estimateNutrition(category) {
  const map = {
    'sut': { calories: 150, protein: 8, carbs: 12, fat: 8 },
    'sebze': { calories: 50, protein: 2, carbs: 10, fat: 0.5 },
    'meyve': { calories: 80, protein: 1, carbs: 20, fat: 0.3 },
    'ekmek': { calories: 250, protein: 8, carbs: 45, fat: 3 },
    'yumurta': { calories: 70, protein: 6, carbs: 0.5, fat: 5 },
    'tahil': { calories: 350, protein: 10, carbs: 70, fat: 2 },
    'yag': { calories: 900, protein: 0, carbs: 0, fat: 100 },
    'genel': { calories: 100, protein: 3, carbs: 15, fat: 3 }
  };
  return map[category] || map['genel'];
}

async function enrichContent() {
  console.log('🔄 İçerik zenginleştirme başlatılıyor...');

  // Fotoğrafı veya kategorisi olmayan ürünleri al
  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, category, image_url')
    .or('image_url.is.null,category.is.null');

  if (error) {
    console.error('❌ Ürün alma hatası:', error);
    return;
  }

  console.log(`📦 ${products?.length || 0} ürün kontrol ediliyor...`);

  let updated = 0;
  for (const product of products || []) {
    try {
      const updates = {};

      // Fotoğraf yoksa ekle
      if (!product.image_url) {
        updates.image_url = getPlaceholderImage(product.name);
      }

      // Kategori yoksa tahmin et
      if (!product.category) {
        const name = product.name.toLowerCase();
        let category = 'genel';
        if (name.includes('süt') || name.includes('yoğurt') || name.includes('peynir')) category = 'sut';
        else if (name.includes('domates') || name.includes('biber') || name.includes('patates')) category = 'sebze';
        else if (name.includes('elma') || name.includes('muz') || name.includes('portakal')) category = 'meyve';
        else if (name.includes('ekmek')) category = 'ekmek';
        else if (name.includes('yumurta')) category = 'yumurta';
        updates.category = category;
      }

      if (Object.keys(updates).length > 0) {
        await supabase
          .from('products')
          .update(updates)
          .eq('id', product.id);

        updated++;
        console.log(`✅ ${product.name}: ${JSON.stringify(updates)}`);
      }
    } catch (e) {
      console.error(`❌ ${product.name} hatası:`, e.message);
    }
  }

  console.log(`\n✅ ${updated} ürün güncellendi!`);
}

enrichContent().catch(console.error);
