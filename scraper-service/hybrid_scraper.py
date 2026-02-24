# scraper-service/hybrid_scraper.py
"""
Hibrit Scraper - Resmi API + Akıllı Scraping
Tüm marketleri entegre şekilde tarar
"""
import asyncio
import os
import sys
import requests
from typing import List, Dict

# API importları
from apis.migros_api import MigrosAPI
from apis.carrefour_api import CarrefourAPI

# Akıllı scraper importu
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
try:
    from smart_scraping import SmartScraper
    HAS_SMART_SCRAPER = True
except ImportError:
    HAS_SMART_SCRAPER = False


async def scrape_all_markets() -> List[Dict]:
    """Tüm marketleri entegre şekilde scrape et"""
    ALL_PRODUCTS = []

    # 1. Migros (Resmi API)
    print("🔍 Migros API entegrasyonu...")
    migros = MigrosAPI()
    migros_products = migros.get_products()
    ALL_PRODUCTS.extend(migros_products)
    print(f"✅ Migros: {len(migros_products)} ürün")

    # 2. Carrefour (Resmi API)
    print("🔍 Carrefour API entegrasyonu...")
    carrefour = CarrefourAPI()
    carrefour_products = carrefour.get_products()
    ALL_PRODUCTS.extend(carrefour_products)
    print(f"✅ Carrefour: {len(carrefour_products)} ürün")

    # 3. Şok ve A101 (Akıllı Scraping)
    if HAS_SMART_SCRAPER:
        print("🔍 Şok ve A101 akıllı scraping...")

        smart_scraper = SmartScraper()

        # Şok için
        sok_products = await smart_scraper.scrape_with_protection(
            'sok',
            'https://www.sokmarket.com.tr/meyve-sebze'
        )
        ALL_PRODUCTS.extend(sok_products)
        print(f"✅ Şok: {len(sok_products)} ürün")

        # A101 için
        a101_products = await smart_scraper.scrape_with_protection(
            'a101',
            'https://www.a101.com.tr/cadde/meyveler-sebzeler'
        )
        ALL_PRODUCTS.extend(a101_products)
        print(f"✅ A101: {len(a101_products)} ürün")
    else:
        print("⚠️ Akıllı scraper modülü bulunamadı")

    return ALL_PRODUCTS


async def send_to_api(products: List[Dict]) -> bool:
    """Verileri Next.js API'sine gönder"""
    api_url = os.getenv('API_BASE_URL', 'http://localhost:3000')
    secret = os.getenv('SCRAPER_SECRET', 'super_secret_key_123')

    if not products:
        print("⚠️ Gönderilecek ürün yok")
        return False

    # Market bazlı grupla
    market_products = {}
    for p in products:
        market_id = p.get('market_id', 'unknown')
        if market_id not in market_products:
            market_products[market_id] = []
        market_products[market_id].append(p)

    success = True
    for market_id, prods in market_products.items():
        try:
            response = requests.post(
                f"{api_url}/api/ingest",
                json={'market_id': market_id, 'products': prods},
                headers={'Authorization': f"Bearer {secret}"},
                timeout=30
            )
            if response.status_code == 200:
                print(f"✅ {market_id}: {len(prods)} ürün gönderildi")
            else:
                print(f"⚠️ {market_id}: {response.status_code}")
                success = False
        except Exception as e:
            print(f"❌ {market_id} API hatası: {e}")
            success = False

    return success


async def main():
    """Ana fonksiyon"""
    print("=" * 50)
    print("🔄 Hibrit scraper başlatılıyor...")
    print("=" * 50)

    products = await scrape_all_markets()
    print(f"\n🎯 Toplam {len(products)} ürün toplandı!")

    # API'ye gönder
    success = await send_to_api(products)

    if success:
        print("\n✅ Tüm veriler başarıyla gönderildi!")
    else:
        print("\n⚠️ Bazı veriler gönderilemedi")

    return products


if __name__ == "__main__":
    asyncio.run(main())
