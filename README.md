# 🛒 Makul Market

**Türkiye'nin Akıllı Market Fiyat Karşılaştırma ve Sepet Optimizasyon Platformu**

Makul Market, kullanıcıların günlük mutfak ihtiyaçlarını en uygun fiyatlarla karşılamalarını sağlayan, gerçek zamanlı veri analitiği ve yapay zeka destekli bir alışveriş asistanıdır. Şok, Migros, A101 ve Carrefour gibi zincir marketlerin fiyatlarını anlık olarak kıyaslar ve en ekonomik sepeti sizin için oluşturur.

---

## ✨ Öne Çıkan Özellikler

- **🔍 Hibrit Canlı Arama**: Scraping (Şok, Getir) ve Unified API entegrasyonu (A101, Migros, Carrefour) ile anlık ve 100% doğru fiyat verisi.
- **⚖️ Akıllı Birim Fiyat (Maliyet) Hesabı**: Farklı gramajlardaki ürünleri otomatik olarak Kg/Litre bazında kıyaslayarak gerçek ucuzluğu bulur.
- **📊 Sepet Optimizasyonu**: Eklediğiniz ürünlerin hangi market kombinasyonunda en ucuza geldiğini hesaplayan "Smart Split" algoritması.
- **🍽️ AI Destekli Tarif Sistemi**: Elinizdeki malzemelere veya bütçenize göre yapay zeka (Genkit) yardımıyla tarif üretme ve malzemeleri tek tıkla sepete ekleme.
- **📍 Konuma Duyarlı Altyapı**: Bölgenizdeki marketlerin güncel stok ve fiyat bilgisini önceliklendirme.
- **📱 Modern & Responsive UI**: Next.js 15 ve Tailwind CSS ile geliştirilmiş, mobil öncelikli premium kullanıcı deneyimi.

---

## 🛠️ Teknoloji Yığını

- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS, Lucide Icons, Shadcn/UI
- **Backend / API**: Next.js Unified API Routes, Python Fast API (Scraper Service)
- **Veri Madenciliği**: Scrapling, Patchright Headless Bypass (Python)
- **AI / LLM**: Google Genkit Framework
- **BaaS**: Supabase (Auth, Database)
- **Dağıtım**: Vercel

---

## 🚀 Kurulum ve Çalıştırma

### 1. Projeyi Klonlayın
```bash
git clone https://github.com/weareasocialyazilim/makulmarket.git
cd makulmarket
```

### 2. Frontend Bağımlılıklarını Yükleyin
```bash
npm install
```

### 3. Scraper Servisini Başlatın (Python)
```bash
cd scraper-service
pip install -r requirements.txt
python main.py
```

### 4. Geliştirme Sunucusunu Çalıştırın
```bash
npm run dev
```

Uygulama varsayılan olarak `http://localhost:3000` adresinde çalışacaktır.

### 5. Ortam Değişkenleri (ENV)
Projeyi çalıştırmadan önce `.env.local` dosyası oluşturun:

```bash
cp .env.example .env.local
```

Gerekli minimum değerler:

```env
NEXT_PUBLIC_SUPABASE_URL=https://obzraroqalbeeluxcuic.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 6. GitHub Ayarları (Secrets/Variables)
GitHub Actions veya deploy pipeline kullanıyorsanız repository ayarlarında şu anahtarları ekleyin:

`Secrets`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `API_SECRET`
- `QWEN_API_KEY`

`Variables`
- `NEXT_PUBLIC_SUPABASE_URL` = `https://obzraroqalbeeluxcuic.supabase.co`
- `API_BASE_URL` = `http://127.0.0.1:9002` (veya production API URL)
- `SCRAPER_SERVICE_URL` = `http://127.0.0.1:8000` (veya production scraper URL)

### 7. Discovery Ürünlerini Doldurma (Sync)
Canlıda ürün görünmesi için sync endpoint'ini en az bir kez çalıştırın:

```bash
curl -X POST "https://www.makulmarket.com/api/sync-discovery?secret=YOUR_API_SECRET"
```

Vercel Cron için aynı endpoint `GET` ile de çalışır:

```bash
https://www.makulmarket.com/api/sync-discovery?secret=YOUR_API_SECRET
```

Not:
- Besin değerleri için `nutrition_cache` tablosu da gereklidir. `supabase_schema.sql` içindeki bu tabloyu SQL Editor'de çalıştırın.
- Sync cevabındaki `nutritionUpsertCount` alanı, o çalıştırmada cache’e yazılan besin kaydı sayısını gösterir.

---

## 📄 Lisans

Bu proje bir ticari girişim prototipidir. Tüm hakları saklıdır.

---

**Developed with ❤️ by Makul Market Team**
