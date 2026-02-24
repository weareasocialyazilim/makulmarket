# scraper-service/smart-scraping.py
"""
Akıllı Scraping - Ban riskini minimize eden güvenli scraper
"""
import asyncio
import random
import time
import os
from playwright.async_api import async_playwright
from fake_useragent import UserAgent

class SmartScraper:
    def __init__(self):
        self.session_count = 0
        self.last_request_time = 0
        self.max_products_per_session = 15  # Oturum başına max ürün
        self.min_request_interval = 3  # Minimum istek aralığı (saniye)

    async def scrape_with_protection(self, market_name: str, url: str):
        """Ban riskini minimize eden akıllı scraping"""

        # 1. Oturum başına max ürün sınırı
        if self.session_count >= self.max_products_per_session:
            print("🔄 Oturum limitine ulaşıldı, yeni oturum başlatılıyor...")
            self.session_count = 0
            await asyncio.sleep(5)  # Yeni oturum öncesi bekleme

        # 2. İnsan gibi rastgele bekleme
        await self.human_like_delay()

        # 3. Gerçek tarayıcı izlenimleri ekle
        async with async_playwright() as p:
            try:
                browser = await p.chromium.launch(
                    headless=True,
                    args=[
                        '--disable-blink-features=AutomationControlled',
                        '--disable-dev-shm-usage',
                        '--no-sandbox',
                    ]
                )
            except Exception as e:
                print(f"❌ Browser başlatma hatası: {e}")
                return []

            context = await browser.new_context(
                viewport={'width': 1920, 'height': 1080},
                locale='tr-TR',
                timezone_id='Europe/Istanbul',
                user_agent=self.get_random_user_agent(),
            )

            # 4. Webdriver izlerini kaldır
            await context.add_init_script("""
                Object.defineProperty(navigator, 'webdriver', {
                    get: () => undefined
                });
                window.chrome = {runtime: {}};
                Object.defineProperty(navigator, 'languages', {
                    get: () => ['tr-TR', 'tr', 'en-US', 'en']
                });
                Object.defineProperty(navigator, 'plugins', {
                    get: () => [1, 2, 3, 4, 5]
                });
            """)

            page = await context.new_page()

            # 5. Console loglarını engelle
            page.on('console', lambda msg: None)

            try:
                # 6. Sayfayı yavaş yükle
                await page.goto(url, wait_until='networkidle', timeout=30000)

                # 7. Rastgele sayfa etkileşimi
                await self.random_page_interaction(page)

                # 8. Ürünleri çıkar
                products = await self.extract_products(page, market_name)
                self.session_count += len(products)

                await browser.close()
                return products

            except Exception as e:
                print(f"❌ Scraping hatası: {e}")
                await browser.close()
                return []

    async def human_like_delay(self):
        """İnsan gibi rastgele bekleme"""
        current_time = time.time()
        elapsed = current_time - self.last_request_time

        if elapsed < self.min_request_interval:
            delay = random.uniform(self.min_request_interval, self.min_request_interval + 5)
            print(f"⏳ {delay:.1f} sn bekleniyor...")
            await asyncio.sleep(delay)

        self.last_request_time = time.time()

    def get_random_user_agent(self):
        """Rastgele gerçekçi user-agent"""
        ua = UserAgent()
        agents = [
            ua.chrome,
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        ]
        return random.choice(agents)

    async def random_page_interaction(self, page):
        """Sayfada rastgele insan etkileşimi"""
        actions = [
            lambda: page.mouse.move(random.randint(100, 800), random.randint(100, 600)),
            lambda: page.keyboard.press('PageDown'),
            lambda: page.evaluate('() => window.scrollBy(0, Math.random() * 300)'),
        ]

        for _ in range(random.randint(1, 3)):
            action = random.choice(actions)
            try:
                if asyncio.iscoroutinefunction(action):
                    await action()
                else:
                    await page.evaluate(action)
                await asyncio.sleep(random.uniform(0.3, 0.8))
            except:
                pass

    async def extract_products(self, page, market_name: str):
        """Ürün çıkarımı (market özelinde)"""
        if market_name == 'sok':
            return await self.extract_sok_products(page)
        elif market_name == 'a101':
            return await self.extract_a101_products(page)
        return []

    async def extract_sok_products(self, page):
        """Şok market özel ürün çıkarımı"""
        products = []

        # Birden fazla selector dene
        selectors = [
            'div[data-testid="product-card"]',
            '.product-card',
            '.product-item',
            '[class*="product"]',
        ]

        product_cards = []
        for selector in selectors:
            try:
                product_cards = await page.query_selector_all(selector)
                if product_cards:
                    print(f"✅ Şok: {selector} ile {len(product_cards)} ürün bulundu")
                    break
            except:
                continue

        for card in product_cards[:self.max_products_per_session]:
            try:
                # İsim ve fiyatı bulmaya çalış
                name = None
                price = None

                # İsim için selector'lar
                name_selectors = ['h3', '.product-name', '.name', '[class*="name"]']
                for sel in name_selectors:
                    try:
                        el = await card.query_selector(sel)
                        if el:
                            name = await el.text_content()
                            if name and len(name.strip()) > 2:
                                break
                    except:
                        continue

                # Fiyat için selector'lar
                price_selectors = ['[class*="price"]', '[class*="Price"]', 'span']
                for sel in price_selectors:
                    try:
                        el = await card.query_selector(sel)
                        if el:
                            price_text = await el.text_content()
                            if price_text and any(c.isdigit() for c in price_text):
                                # Fiyatı parse et
                                import re
                                match = re.search(r'[\d,]+\.?\d*', price_text.replace(',', '.'))
                                if match:
                                    price = float(match.group().replace(',', ''))
                                    break
                    except:
                        continue

                if name and price and price > 0 and price < 10000:
                    products.append({
                        'id': f"sok_{hash(name)}",
                        'name': name.strip()[:100],
                        'price': price,
                        'market_id': 'sok-istanbul-1',
                        'in_stock': True
                    })
            except Exception as e:
                continue

        return products

    async def extract_a101_products(self, page):
        """A101 özel ürün çıkarımı"""
        products = []

        selectors = [
            '.product-item',
            '.product',
            '[class*="product"]',
        ]

        product_items = []
        for selector in selectors:
            try:
                product_items = await page.query_selector_all(selector)
                if product_items:
                    print(f"✅ A101: {selector} ile {len(product_items)} ürün bulundu")
                    break
            except:
                continue

        for item in product_items[:self.max_products_per_session]:
            try:
                name = None
                price = None

                name_selectors = ['.name', '.product-name', 'h3', '[class*="name"]']
                for sel in name_selectors:
                    try:
                        el = await item.query_selector(sel)
                        if el:
                            name = await el.text_content()
                            if name and len(name.strip()) > 2:
                                break
                    except:
                        continue

                price_selectors = ['.current-price', '.price', '[class*="price"]']
                for sel in price_selectors:
                    try:
                        el = await item.query_selector(sel)
                        if el:
                            price_text = await el.text_content()
                            if price_text and any(c.isdigit() for c in price_text):
                                import re
                                match = re.search(r'[\d,]+\.?\d*', price_text.replace(',', '.'))
                                if match:
                                    price = float(match.group().replace(',', ''))
                                    break
                    except:
                        continue

                if name and price and price > 0 and price < 10000:
                    products.append({
                        'id': f"a101_{hash(name)}",
                        'name': name.strip()[:100],
                        'price': price,
                        'market_id': 'a101-istanbul-1',
                        'in_stock': True
                    })
            except Exception as e:
                continue

        return products


async def main():
    scraper = SmartScraper()

    MARKETS = {
        'sok': 'https://www.sokmarket.com.tr',
        'a101': 'https://www.a101.com.tr',
    }

    ALL_PRODUCTS = []

    for market, url in MARKETS.items():
        print(f"\n🛡️ {market} için akıllı scraping başlatılıyor...")
        try:
            products = await scraper.scrape_with_protection(market, url)
            ALL_PRODUCTS.extend(products)
            print(f"✅ {market}: {len(products)} ürün alındı")
        except Exception as e:
            print(f"❌ {market} hatası: {e}")

    print(f"\n📊 Toplam: {len(ALL_PRODUCTS)} ürün")
    return ALL_PRODUCTS


if __name__ == "__main__":
    asyncio.run(main())
