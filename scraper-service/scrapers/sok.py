# scraper-service/scrapers/sok.py
import asyncio
from playwright.async_api import Page

async def scrape_sok(page: Page, city="istanbul"):
    await page.goto("https://www.sokmarket.com.tr")
    products = []

    # Şok'un dinamik yapısına uygun selector'lar
    product_cards = await page.query_selector_all('div[data-testid="product-card"]')

    for card in product_cards[:15]:
        try:
            name_elem = await card.query_selector('h3')
            price_elem = await card.query_selector('span[data-testid="price"]')

            if name_elem and price_elem:
                name = await name_elem.text_content()
                price_text = await price_elem.text_content()
                price = float(price_text.replace('TL', '').replace(',', '.').strip())

                products.append({
                    'id': f"sok_{name.lower().replace(' ', '_')}",
                    'name': name,
                    'price': price,
                    'category': detect_category(name),
                    'image_url': None,
                    'in_stock': True
                })
        except Exception as e:
            continue

    return products

def detect_category(name: str) -> str:
    name_lower = name.lower()
    if any(x in name_lower for x in ['süt', 'yoğurt', 'peynir']):
        return 'sut'
    elif 'domates' in name_lower:
        return 'sebze'
    elif 'ekmek' in name_lower:
        return 'ekmek'
    else:
        return 'genel'
