# scraper-service/scrapers/a101.py
import asyncio
from playwright.async_api import Page

async def scrape_a101(page: Page, city="istanbul"):
    await page.goto("https://www.a101.com.tr")
    products = []

    product_items = await page.query_selector_all('.product-item')

    for item in product_items[:15]:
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
                    'category': detect_category(name),
                    'image_url': None,
                    'in_stock': True
                })
        except Exception as e:
            continue

    return products

def detect_category(name: str) -> str:
    # A101'e özel kategori tespiti
    name_lower = name.lower()
    if 'yumurta' in name_lower:
        return 'yumurta'
    elif any(x in name_lower for x in ['makarna', 'pirinç']):
        return 'kuruyemis'
    else:
        return 'genel'
