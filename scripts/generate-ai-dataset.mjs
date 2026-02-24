// scripts/generate-ai-dataset.mjs
import { writeFile } from 'fs/promises';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Türkçe alışveriş kalıpları
const TEMPLATES = {
  recipe: [
    "Bugün ne pişireyim?",
    "Akşam yemeği fikri ver",
    "Çocuklar için kolay yemek",
    "Diyet listesi öner",
    "Sebzeli tarif istiyorum"
  ],
  budget: [
    "50 TL'ye alışveriş listesi",
    "100 TL ile ne alabilirim?",
    "Aile için 200 TL'lik liste",
    "Öğrenci bütçesiyle alışveriş",
    "Haftalık temel ihtiyaç listesi"
  ]
};

async function generateDataset() {
  // Ürünleri al
  const { data: products } = await supabase
    .from('products')
    .select('id, name, category')
    .limit(50);

  if (!products?.length) {
    console.log('Ürün verisi bulunamadı. Önce seed verisi yükleyin.');
    return;
  }

  const dataset = [];

  // Tarif örnekleri
  TEMPLATES.recipe.forEach(input => {
    const selected = getRandomProducts(products, 3);
    const items = selected.map(p => p.name).join(', ');
    const productIds = selected.map(p => p.id).join(',');

    dataset.push({
      input,
      output: `${getRandomRecipeName()}
Malzemeler: ${items}
Hazırlanma: ${getRandomTime()} dk
Adımlar: ${getRandomSteps()}
[Sepeti Doldur](https://www.makulmarket.com/basket?items=${productIds})`
    });
  });

  // Bütçe örnekleri
  TEMPLATES.budget.forEach(input => {
    const budget = parseInt(input.match(/\d+/)?.[0] || '100');
    const selected = getRandomProducts(products, Math.min(5, Math.floor(budget / 20)));
    const total = selected.reduce((sum, p) => sum + getRandomPrice(), 0);
    const productIds = selected.map(p => p.id).join(',');

    dataset.push({
      input,
      output: `${budget} TL'lik Dengeli Liste:
${selected.map(p => `- ${p.name}: ${getRandomPrice()} TL`).join('\n')}
Toplam: ${total.toFixed(2)} TL
[Sepeti Doldur](https://www.makulmarket.com/basket?items=${productIds})`
    });
  });

  await writeFile('src/lib/ai/dataset.json', JSON.stringify(dataset, null, 2));
  console.log(`✅ ${dataset.length} adet AI eğitim verisi oluşturuldu.`);
}

function getRandomProducts(products, count) {
  const shuffled = [...products].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function getRandomRecipeName() {
  const names = ['Kolay Sebzeli Makarna', 'Hızlı Tavuk Salatası', 'Pratik Mercimek Çorbası', 'Lezzetli Patates Kızartması'];
  return names[Math.floor(Math.random() * names.length)];
}

function getRandomTime() {
  return [15, 20, 25, 30][Math.floor(Math.random() * 4)];
}

function getRandomSteps() {
  return '1) Malzemeleri hazırlayın, 2) Pişirin, 3) Servis edin.';
}

function getRandomPrice() {
  return parseFloat((Math.random() * 30 + 10).toFixed(2));
}

generateDataset().catch(console.error);
