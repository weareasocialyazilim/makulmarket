import asyncio
import os
import requests
from playwright.async_api import async_playwright
from urllib.parse import urljoin, urlparse
import re
import json

class AutoDiscoveryScraper:
    def __init__(self):
        self.discovered_products = set()

    async def discover_products_from_market(self, market_url: str, market_name: str):
        """Market sitesindeki tüm ürünleri otomatik keşfet"""
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            page = await browser.new_page()

            try:
                # Ana kategori sayfalarını gez
                await page.goto(market_url, timeout=30000)
                category_links = await self.extract_category_links(page, market_url)

                for category_url in category_links[:5]:  # İlk 5 kategoriyi tara
                    await page.goto(category_url, timeout=30000)
                    product_links = await self.extract_product_links(page, market_url)

                    for product_url in product_links[:10]:  # Kategori başına 10 ürün
                        product_data = await self.scrape_product_details(page, product_url, market_name)
                        if product_data:
                            self.discovered_products.add(product_data['id'])
                            yield product_data

            except Exception as e:
                print(f"Keşif hatası ({market_name}): {e}")
            finally:
                await browser.close()

    async def extract_category_links(self, page, base_url: str):
        """Kategori linklerini otomatik bul"""
        links = []
        category_selectors = [
            'a[href*="kategori"]',
            'a[href*="category"]',
            '.category-link',
            '[data-testid*="category"]',
            'nav a',
            '.menu a'
        ]

        for selector in category_selectors:
            try:
                elements = await page.query_selector_all(selector)
                for el in elements:
                    href = await el.get_attribute('href')
                    if href and not href.startswith('#'):
                        full_url = urljoin(base_url, href)
                        if full_url not in links and base_url in full_url:
                            links.append(full_url)
            except:
                continue
        return list(set(links))[:10]  # Max 10 kategori, duplicate'leri kaldır

    async def extract_product_links(self, page, base_url: str):
        """Ürün linklerini otomatik bul"""
        links = []
        product_selectors = [
            'a[href*="/urun/"]',
            'a[href*="/product/"]',
            '.product-link',
            '[data-testid*="product"]',
            '.product a',
            '.item a'
        ]

        for selector in product_selectors:
            try:
                elements = await page.query_selector_all(selector)
                for el in elements:
                    href = await el.get_attribute('href')
                    if href and not href.startswith('#'):
                        full_url = urljoin(base_url, href)
                        if full_url not in links and base_url in full_url:
                            links.append(full_url)
            except:
                continue
        return list(set(links))[:20]  # Max 20 ürün

    async def scrape_product_details(self, page, product_url: str, market_name: str):
        """Ürün detaylarını otomatik çıkar"""
        try:
            await page.goto(product_url, timeout=15000)
            await page.wait_for_timeout(1000)  # Sayfa yüklenmesi bekle

            # Ürün adını bul
            name_selectors = ['h1', '.product-name', '.product-title', '[data-testid="product-name"]', 'h1.title']
            name = None
            for selector in name_selectors:
                try:
                    el = await page.query_selector(selector)
                    if el:
                        name = await el.text_content()
                        if name and len(name.strip()) > 2:
                            break
                except:
                    continue

            if not name:
                return None

            # Fiyatı bul
            price_selectors = ['.price', '.current-price', '.product-price', '[data-testid="price"]', '.sales-price']
            price_text = None
            for selector in price_selectors:
                try:
                    el = await page.query_selector(selector)
                    if el:
                        price_text = await el.text_content()
                        if price_text:
                            break
                except:
                    continue

            if not price_text:
                return None

            # Fiyatı sayıya çevir
            price_match = re.search(r'[\d,]+\.?\d*', price_text.replace(',', '.'))
            if not price_match:
                return None
            price = float(price_match.group().replace(',', ''))

            if price <= 0 or price > 10000:  # Mantıksız fiyatları filtrele
                return None

            # Ürün ID oluştur
            clean_name = re.sub(r'[^a-z0-9]', '_', name.lower()[:30])
            product_id = f"{market_name}_{clean_name}"

            # Duplicate kontrolü
            if product_id in self.discovered_products:
                return None

            # Fotoğraf URL'sini bul
            image_url = await self.extract_image_url(page)

            return {
                'id': product_id,
                'name': name.strip()[:100],  # Max 100 karakter
                'price': price,
                'image_url': image_url,
                'category': self.detect_category(name),
                'market_id': f"{market_name}_istanbul_1",
                'in_stock': True
            }

        except Exception as e:
            # Detay hatası - ürünü atla ama devam et
            return None

    async def extract_image_url(self, page):
        """Ürün fotoğrafını otomatik bul"""
        image_selectors = [
            'img[data-testid="product-image"]',
            '.product-image img',
            '.product img',
            '[class*="image"] img',
            'img[src*="product"]',
            '.gallery img',
            '#product-image'
        ]

        for selector in image_selectors:
            try:
                el = await page.query_selector(selector)
                if el:
                    src = await el.get_attribute('src') or await el.get_attribute('data-src')
                    if src:
                        if src.startswith('//'):
                            src = 'https:' + src
                        if src.startswith('http'):
                            return src
            except:
                continue
        return None

    def detect_category(self, name: str) -> str:
        name_lower = name.lower()
        if any(x in name_lower for x in ['süt', 'yoğurt', 'peynir', 'krema', 'tereyağ']):
            return 'sut'
        elif any(x in name_lower for x in ['domates', 'salatalık', 'patates', 'soğan', 'biber', 'sarimsak', 'maydanoz', 'marul']):
            return 'sebze'
        elif any(x in name_lower for x in ['elma', 'muz', 'portakal', 'armut', 'üzüm']):
            return 'meyve'
        elif 'ekmek' in name_lower:
            return 'ekmek'
        elif 'yumurta' in name_lower:
            return 'yumurta'
        elif any(x in name_lower for x in ['makarna', 'pirinç', 'un', 'bulgur']):
            return 'tahil'
        elif any(x in name_lower for x in ['zeytin', 'zeytinyağ', 'ayçiçek']):
            return 'yag'
        elif any(x in name_lower for x in ['kola', 'fanta', 'sprite', 'meyve suyu', 'su']):
            return 'icecek'
        else:
            return 'genel'


async def send_to_api(products: list):
    """Verileri Next.js API'sine gönder"""
    if not products:
        print("Gönderilecek ürün yok.")
        return

    # Market bazlı grupla
    market_products = {}
    for p in products:
        market_id = p.pop('market_id')
        if market_id not in market_products:
            market_products[market_id] = []
        market_products[market_id].append(p)

    api_url = os.getenv("API_BASE_URL", "http://localhost:3000")
    scraper_secret = os.getenv("SCRAPER_SECRET", "super_secret_key_123")

    for market_id, prods in market_products.items():
        try:
            response = requests.post(
                f"{api_url}/api/ingest",
                json={'market_id': market_id, 'products': prods},
                headers={'Authorization': f"Bearer {scraper_secret}"},
                timeout=60
            )
            print(f"📤 {market_id}: {response.status_code} - {len(prods)} ürün")
        except Exception as e:
            print(f"❌ API hatası ({market_id}): {e}")


async def main():
    scraper = AutoDiscoveryScraper()
    MARKETS = {
        'sok': 'https://www.sokmarket.com.tr',
        'a101': 'https://www.a101.com.tr',
    }

    ALL_PRODUCTS = []

    for market_name, market_url in MARKETS.items():
        print(f"\n🔍 {market_name} keşfediliyor...")
        try:
            async for product in scraper.discover_products_from_market(market_url, market_name):
                ALL_PRODUCTS.append(product)
                print(f"✅ {product['name'][:40]} - {product['price']} TL")
        except Exception as e:
            print(f"❌ {market_name} hatası: {e}")

    print(f"\n📊 Toplam {len(ALL_PRODUCTS)} ürün keşfedildi.")

    # API'ye gönder
    await send_to_api(ALL_PRODUCTS)


if __name__ == "__main__":
    asyncio.run(main())
