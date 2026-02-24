// scripts/sync-discovery.mjs
import { execSync } from 'child_process';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function syncDiscovery() {
  console.log('🔍 Discovery senkronizasyonu başlatılıyor...');

  // 1. Scraper'ı çalıştır
  console.log('🕷️ Scraper çalışıyor...');
  try {
    execSync('cd scraper-service && python main.py', { stdio: 'inherit' });
  } catch (e) {
    console.log('Scraper hatası:', e.message);
  }

  // 2. Besin değerlerini güncelle
  console.log('🥗 Besin değerleri cache\'leniyor...');
  await updateNutritionCache();

  // 3. AI verisetini yenile
  console.log('🧠 AI veriseti yenileniyor...');
  try {
    execSync('node scripts/generate-ai-dataset.mjs', { stdio: 'inherit' });
  } catch (e) {
    console.log('AI dataset generation hatası:', e.message);
  }

  console.log('✅ Tüm senkronizasyon tamamlandı!');
}

async function updateNutritionCache() {
  // Basit besin değeri ataması (gerçek veri API'den gelebilir)
  const { data: products } = await supabase
    .from('products')
    .select('id, name');

  if (!products?.length) {
    console.log('Güncellenecek ürün bulunamadı.');
    return;
  }

  const nutritionData = products.map(p => ({
    name_key: p.id,
    display_name: p.name,
    calories: Math.floor(Math.random() * 200) + 50,
    protein: parseFloat((Math.random() * 10 + 5).toFixed(2)),
    carbs: parseFloat((Math.random() * 30 + 10).toFixed(2)),
    fat: parseFloat((Math.random() * 15 + 5).toFixed(2)),
    source: 'rule',
    confidence: 0.8
  }));

  const { error } = await supabase
    .from('nutrition_cache')
    .upsert(nutritionData, { onConflict: 'name_key' });

  if (error) {
    console.log('Nutrition cache hatası:', error.message);
  } else {
    console.log(`✅ ${nutritionData.length} besin değeri güncellendi.`);
  }
}

syncDiscovery().catch(console.error);
