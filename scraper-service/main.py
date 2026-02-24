import re
import os
import asyncio
import json
import random
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
from bs4 import BeautifulSoup
from curl_cffi import requests
from fake_useragent import UserAgent

app = FastAPI(title="MakulMarket Scraper Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# User-Agent rotasyonu için
ua = UserAgent()

class ProductResult(BaseModel):
    id: str
    title: str
    market: str
    price: float
    brand: Optional[str] = None
    volume: Optional[str] = None
    unitPrice: Optional[str] = None
    imageUrl: Optional[str] = None
    url: Optional[str] = None

# API configuration
API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:3000")
SCRAPER_SECRET = os.getenv("SCRAPER_SECRET", "super_secret_key_123")

@app.get("/")
def read_root():
    return {"status": "Scraper Service is running", "version": "2.0"}

def scrape_getir(query: str) -> List[ProductResult]:
    """Getir.com Arama - Getir'in adres seçimi (Cloudflare + Session) koruması vardır."""
    results = []
    try:
        # Geçici olarak Getir entegrasyonu adres cookie'si olmadığı için limitlenmiştir.
        pass
    except Exception as e:
        print(f"Getir Scraping Error: {e}")

    return results

def scrape_sok(query: str) -> List[ProductResult]:
    """Sokmarket.com.tr Arama"""
    results = []
    try:
        url = f"https://www.sokmarket.com.tr/arama?q={query}"

        response = requests.get(
            url,
            impersonate="chrome120",
            timeout=15,
            headers={"User-Agent": ua.random}
        )
        if response.status_code != 200:
            return results

        soup = BeautifulSoup(response.text, "html.parser")

        # Şok DOM parser
        price_elements = soup.find_all(string=re.compile(r"₺"))
        seen_products = set()

        idx = 0
        for el in price_elements:
            card = el.parent
            for _ in range(5):
                if card and card.name != 'body':
                    if card.find("img"):
                        break
                    card = card.parent

            if card and card.name != 'body':
                text_content = card.get_text(separator=" | ")
                if text_content in seen_products:
                    continue
                seen_products.add(text_content)

                parts = [p.strip() for p in text_content.split(" | ") if p.strip()]

                title = parts[0] if parts else "Bilinmeyen Ürün"

                # Parse price
                price_match = re.search(r'([\d,.]+)\s*₺', text_content.replace(' | ', ''))
                if price_match:
                    raw_price = price_match.group(1).replace('.', '')
                    raw_price = raw_price.replace(',', '.')
                    price_val = float(raw_price)
                else:
                    price_val = 0.0

                # Volume extraction
                volume_match = re.search(r'(\d+[.,]?\d*\s*(?:g|gr|gram|ml|l|lt|kg|adet))\b', title, re.IGNORECASE)
                volume = volume_match.group(1) if volume_match else ""

                # Brand extraction
                brand = ""
                if " " in title:
                    potential_brand = title.split(" ")[0]
                    if potential_brand.isupper() or len(potential_brand) > 2:
                        brand = potential_brand

                # Image extraction
                img_tag = card.find("img")
                img_url = img_tag.get("src") if img_tag else None
                if img_url and img_url.startswith("//"):
                    img_url = "https:" + img_url

                results.append(ProductResult(
                    id=f"sok-{idx}",
                    title=title,
                    market="Şok",
                    price=price_val,
                    brand=brand,
                    volume=volume,
                    imageUrl=img_url,
                    unitPrice=None,
                    url=url
                ))
                idx += 1

                if len(results) >= 10:
                    break

    except Exception as e:
        print(f"Şok Scraping Error: {e}")

    return results

async def scrape_migros_api() -> List[Dict]:
    """Migros API scraping - Mock (gerçek API entegrasyonu için güncellenecek)"""
    return [
        {'id': 'migros_sut_1', 'name': 'Pınar Süt 1L', 'price': 24.5, 'category': 'sut', 'image_url': None},
        {'id': 'migros_domates_1', 'name': 'Domates 1kg', 'price': 21.0, 'category': 'sebze', 'image_url': None}
    ]

async def scrape_carrefour_api() -> List[Dict]:
    """Carrefour API scraping - Mock"""
    return [
        {'id': 'carrefour_sut_1', 'name': 'Sütaş Süt 1L', 'price': 23.8, 'category': 'sut', 'image_url': None},
        {'id': 'carrefour_biber_1', 'name': 'Yeşil Biber 1kg', 'price': 19.5, 'category': 'sebze', 'image_url': None}
    ]

async def scrape_a101_with_playwright() -> List[Dict]:
    """A101 scraping with Playwright - dinamik içerik"""
    from playwright.async_api import async_playwright

    results = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            user_agent=ua.random,
            viewport={'width': 1920, 'height': 1080}
        )

        try:
            page = await context.new_page()
            await page.goto("https://www.a101.com.tr", timeout=30000)
            await page.wait_for_timeout(2000)

            # A101'in gerçek selector'ları ile güncellenmeli
            # Şimdilik örnek veri
            results = [
                {'id': 'a101_sut_1', 'name': 'Pınar Süt 1L', 'price': 22.5, 'category': 'sut', 'image_url': None},
                {'id': 'a101_ekmek_1', 'name': 'Ekmek 500g', 'price': 12.0, 'category': 'ekmek', 'image_url': None}
            ]

            await browser.close()
        except Exception as e:
            print(f"A101 Scraping Error: {e}")
            await browser.close()

    return results

async def send_to_api(products: List[Dict], market_id: str):
    """Verileri Next.js API'sine gönder"""
    import requests as sync_requests

    try:
        response = sync_requests.post(
            f"{API_BASE_URL}/api/ingest",
            json={'market_id': market_id, 'products': products},
            headers={'Authorization': f"Bearer {SCRAPER_SECRET}"},
            timeout=30
        )
        print(f"API cevabı ({market_id}): {response.status_code}")
        return response.status_code == 200
    except Exception as e:
        print(f"API hatası: {e}")
        return False

@app.get("/api/search", response_model=List[ProductResult])
async def search_market(q: str = Query(..., min_length=2)):
    """Getir ve Şok marketlerinde arama yapar."""
    loop = asyncio.get_event_loop()
    sok_task = loop.run_in_executor(None, scrape_sok, q)
    getir_task = loop.run_in_executor(None, scrape_getir, q)

    sok_results, getir_results = await asyncio.gather(sok_task, getir_task)

    all_results = sok_results + getir_results
    return all_results

@app.post("/api/sync-all")
async def sync_all_markets():
    """Tüm marketleri scrape et ve API'ye gönder"""
    results = {}

    # Şok
    loop = asyncio.get_event_loop()
    sok_task = loop.run_in_executor(None, lambda: scrape_sok("süt"))
    sok_products = await sok_task

    sok_formatted = [
        {
            'id': p.id,
            'name': p.title,
            'price': p.price,
            'category': 'genel',
            'image_url': p.imageUrl,
            'in_stock': True
        }
        for p in sok_products
    ]

    if sok_formatted:
        results['sok'] = await send_to_api(sok_formatted, 'sok-istanbul-1')

    # Migros (API mock)
    migros_products = await scrape_migros_api()
    if migros_products:
        results['migros'] = await send_to_api(migros_products, 'migros-istanbul-1')

    # Carrefour (API mock)
    carrefour_products = await scrape_carrefour_api()
    if carrefour_products:
        results['carrefour'] = await send_to_api(carrefour_products, 'carrefour-istanbul-1')

    # A101 (Playwright)
    a101_products = await scrape_a101_with_playwright()
    if a101_products:
        results['a101'] = await send_to_api(a101_products, 'a101-istanbul-1')

    return {"status": "completed", "results": results}

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "api_url": API_BASE_URL,
        "random_ua": ua.random[:50] + "..."
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
