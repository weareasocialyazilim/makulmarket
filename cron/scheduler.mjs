// cron/scheduler.mjs
import { exec } from 'child_process';
import { promisify } from 'util';
import { createClient } from '@supabase/supabase-js';

const execAsync = promisify(exec);

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function dailyAutomation() {
  console.log('🔄 Günlük otomatik süreç başlatılıyor...');
  console.log('⏰ Zaman:', new Date().toISOString());

  try {
    // 1. Ürün keşfi ve fiyat toplama
    console.log('\n🕷️ Adım 1: Scraper çalışıyor...');
    try {
      await execAsync('cd scraper-service && python auto-discovery.py', { timeout: 300000 });
      console.log('✅ Scraper tamamlandı');
    } catch (e) {
      console.log('⚠️ Scraper hatası:', e.message);
    }

    // 2. AI içerik motoru - fotoğraf ve açıklama
    console.log('\n🤖 Adım 2: AI içerik motoru çalışıyor...');
    try {
      await execAsync('node scripts/enrich-content.mjs', { timeout: 120000 });
      console.log('✅ AI içerik tamamlandı');
    } catch (e) {
      console.log('⚠️ AI içerik hatası:', e.message);
    }

    // 3. AI eğitim verisini güncelle
    console.log('\n🧠 Adım 3: AI veriseti yenileniyor...');
    try {
      await execAsync('node scripts/generate-ai-dataset.mjs', { timeout: 60000 });
      console.log('✅ AI veriseti tamamlandı');
    } catch (e) {
      console.log('⚠️ AI dataset hatası:', e.message);
    }

    // 4. İstatistikleri logla
    await logStatistics();

    console.log('\n✅ Tüm otomatik süreç tamamlandı!');
  } catch (error) {
    console.error('❌ Otomasyon genel hatası:', error);
  }
}

async function logStatistics() {
  try {
    const { count: productCount } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true });

    const { count: priceCount } = await supabase
      .from('prices')
      .select('*', { count: 'exact', head: true });

    console.log('\n📊 İstatistikler:');
    console.log(`   - Toplam ürün: ${productCount}`);
    console.log(`   - Toplam fiyat: ${priceCount}`);

    // AI events logla
    const { count: aiEvents } = await supabase
      .from('ai_runtime_events')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

    console.log(`   - Son 24s AI istekleri: ${aiEvents}`);
  } catch (e) {
    console.log('İstatistik hatası:', e.message);
  }
}

// Doğrudan çalıştırıldığında
if (require.main === module) {
  dailyAutomation()
    .then(() => {
      console.log('\n🎉 Scheduler tamamlandı');
      process.exit(0);
    })
    .catch((e) => {
      console.error('\n❌ Scheduler hatası:', e);
      process.exit(1);
    });
}

export default dailyAutomation;
