# scraper-service/production_scraper.py
"""
Üretim Hazır Scraper
Tüm marketleri entegre şekilde tarar ve API'ye gönderir
"""
import asyncio
import os
import requests
from typing import List, Dict

# ========== RESMİ API ENTEGRASYONLARI ==========
class OfficialAPI:
    def __init__(self, name: str, base_url: str):
        self.name = name
        self.base_url = base_url
        self.headers = {
            'User-Agent': 'MakulMarket/1.0 (+https://www.makulmarket.com)',
            'Accept': 'application/json'
        }

    def get_products(self) -> List[Dict]:
        return []


class MigrosAPI(OfficialAPI):
    def __init__(self):
        super().__init__('migros', 'https://api.migros.com.tr/api/v1')

    def get_products(self) -> List[Dict]:
        try:
            categories = ["sut-ve-sut-urunleri", "sebze-meyve", "temel-gida"]
            all_products = []

            for cat in categories:
                response = requests.get(
                    f"{self.base_url}/products",
                    params={'category': cat, 'limit': 20},
                    headers=self.headers,
                    timeout=8
                )

                if response.status_code == 200:
                    data = response.json()
                    products = data.get('data', [])

                    for product in products[:15]:
                        all_products.append({
                            'id': f"migros_{product.get('id', hash(product.get('name', '')))}",
                            'name': product.get('name', ''),
                            'price': float(product.get('price', 0)),
                            'category': cat,
                            'image_url': product.get('image'),
                            'market_id': 'migros-istanbul-1',
                            'in_stock': True
                        })
            return all_products
        except Exception as e:
            print(f"Migros hatası: {e}")
            return []


class CarrefourAPI(OfficialAPI):
    def __init__(self):
        super().__init__('carrefour', 'https://www.carrefoursa.com/api')

    def get_products(self) -> List[Dict]:
        try:
            queries = ["süt", "domates", "ekmek", "yumurta", "elma"]
            all_products = []

            for q in queries:
                response = requests.get(
                    f"{self.base_url}/search",
                    params={'query': q, 'limit': 15},
                    headers=self.headers,
                    timeout=8
                )

                if response.status_code == 200:
                    data = response.json()
                    products = data.get('products', [])

                    for product in products[:10]:
                        price = 0
                        if isinstance(product.get('price'), dict):
                            price = float(product.get('price', {}).get('value', 0))
                        elif isinstance(product.get('price'), (int, float)):
                            price = float(product.get('price', 0))

                        all_products.append({
                            'id': f"carrefour_{product.get('code', hash(product.get('name', '')))}",
                            'name': product.get('name', ''),
                            'price': price,
                            'category': product.get('category', 'genel'),
                            'image_url': product.get('image'),
                            'market_id': 'carrefour-istanbul-1',
                            'in_stock': True
                        })
            return all_products
        except Exception as e:
            print(f"Carrefour hatası: {e}")
            return []


# ========== AKILLI SCRAPING (ŞOK & A101) ==========
class SmartScraper:
    def __init__(self):
        self.session_products = 0

    async def scrape_market(self, market: str, url: str) -> List[Dict]:
        if self.session_products >= 12:  # Güvenli limit
            return []

        try:
            from playwright.async_api import async_playwright
            import random

            async with async_playwright() as p:
                browser = await p.chromium.launch(headless=True)
                context = await browser.new_context(
                    viewport={'width': 1920, 'height': 1080},
                    locale='tr-TR'
                )
                await context.add_init_script("""
                    Object.defineProperty(navigator, 'webdriver', {
                        get: () => undefined
                    });
                    window.chrome = {runtime: {}};
                """)

                page = await context.new_page()
                await page.goto(url, timeout=15000)
                await asyncio.sleep(random.uniform(2, 4))

                products = []
                if market == 'sok':
                    products = await self._scrape_sok(page)
                elif market == 'a101':
                    products = await self._scrape_a101(page)

                self.session_products += len(products)
                await browser.close()
                return products

        except Exception as e:
            print(f"{market} scraper hatası: {e}")
            return []

    async def _scrape_sok(self, page):
        products = []
        try:
            cards = await page.query_selector_all('div[data-testid="product-card"]')
            for card in cards[:8]:
                try:
                    name_elem = await card.query_selector('h3')
                    price_elem = await card.query_selector('span[data-testid="price"]')
                    if name_elem and price_elem:
                        name = await name_elem.text_content()
                        price_text = await price_elem.text_content()
                        price = float(price_text.replace('TL', '').replace(',', '.').strip())
                        products.append({
                            'id': f"sok_{hash(name)}",
                            'name': name,
                            'price': price,
                            'market_id': 'sok-istanbul-1',
                            'in_stock': True
                        })
                except:
                    continue
        except:
            pass
        return products

    async def _scrape_a101(self, page):
        products = []
        try:
            items = await page.query_selector_all('.product-item')
            for item in items[:8]:
                try:
                    name_elem = await item.query_selector('.name')
                    price_elem = await item.query_selector('.current-price')
                    if name_elem and price_elem:
                        name = await name_elem.text_content()
                        price_text = await price_elem.text_content()
                        price = float(price_text.replace('TL', '').replace(',', '.').strip())
                        products.append({
                            'id': f"a101_{hash(name)}",
                            'name': name,
                            'price': price,
                            'market_id': 'a101-istanbul-1',
                            'in_stock': True
                        })
                except:
                    continue
        except:
            pass
        return products


# ========== ANA FONKSİYON ==========
async def main():
    ALL_PRODUCTS = []

    print("=" * 50)
    print("🔄 Üretim scraper başlatılıyor...")
    print("=" * 50)

    # Resmi API'ler (öncelikli)
    print("\n✅ Migros API...")
    migros = MigrosAPI()
    migros_products = migros.get_products()
    ALL_PRODUCTS.extend(migros_products)
    print(f"   → {len(migros_products)} ürün")

    print("✅ Carrefour API...")
    carrefour = CarrefourAPI()
    carrefour_products = carrefour.get_products()
    ALL_PRODUCTS.extend(carrefour_products)
    print(f"   → {len(carrefour_products)} ürün")

    # Akıllı scraping (yedek)
    print("\n🔄 Şok ve A101 akıllı scraping...")
    scraper = SmartScraper()

    try:
        sok_products = await scraper.scrape_market('sok', 'https://www.sokmarket.com.tr/meyve-sebze')
        ALL_PRODUCTS.extend(sok_products)
        print(f"   → Şok: {len(sok_products)} ürün")
    except Exception as e:
        print(f"   ⚠️ Şok hatası: {e}")

    try:
        a101_products = await scraper.scrape_market('a101', 'https://www.a101.com.tr/cadde/meyveler-sebzeler')
        ALL_PRODUCTS.extend(a101_products)
        print(f"   → A101: {len(a101_products)} ürün")
    except Exception as e:
        print(f"   ⚠️ A101 hatası: {e}")

    # API'ye gönder
    api_url = os.getenv('API_BASE_URL', 'http://localhost:3000')
    secret = os.getenv('SCRAPER_SECRET', 'super_secret_key_123')

    print(f"\n📤 Toplam {len(ALL_PRODUCTS)} ürün gönderiliyor...")

    try:
        response = requests.post(
            f"{api_url}/api/ingest",
            json={'products': ALL_PRODUCTS},
            headers={'Authorization': f"Bearer {secret}"},
            timeout=30
        )
        print(f"✅ API yanıtı: {response.status_code}")
    except Exception as e:
        print(f"❌ Gönderim hatası: {e}")

    print("\n🎉 Scraping tamamlandı!")
    return ALL_PRODUCTS


if __name__ == "__main__":
    asyncio.run(main())
