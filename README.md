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
- **BaaS**: Firebase (Auth, Firestore)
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

---

## 📄 Lisans

Bu proje bir ticari girişim prototipidir. Tüm hakları saklıdır.

---

**Developed with ❤️ by Makul Market Team**
