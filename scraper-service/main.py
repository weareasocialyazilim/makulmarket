import re
import asyncio
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from bs4 import BeautifulSoup
from curl_cffi import requests

app = FastAPI(title="MakulMarket Scraper Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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

@app.get("/")
def read_root():
    return {"status": "Scraper Service is running"}

def scrape_getir(query: str) -> List[ProductResult]:
    """Getir.com Arama - Getir'in adres seçimi (Cloudflare + Session) koruması vardır.
       Aşmak için proxy havuzu veya tarayıcı üzerinden manuel adres tıklatma gerekir."""
    results = []
    try:
        # Geçici olarak Getir entegrasyonu adres cookie'si olmadığı için limitlenmiştir.
        # İleride proxy/session yöneticisi ile zenginleştirilebilir.
        pass
    except Exception as e:
        print(f"Getir Scraping Error: {e}")
        
    return results

def scrape_sok(query: str) -> List[ProductResult]:
    """Sokmarket.com.tr Arama"""
    results = []
    try:
        # url encode the query
        url = f"https://www.sokmarket.com.tr/arama?q={query}"
        
        # curl_cffi TLS impersonation protects against basic WAF blocks
        response = requests.get(url, impersonate="chrome120", timeout=15)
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
                
                # Split texts logically. Usually name is first or before price
                parts = [p.strip() for p in text_content.split(" | ") if p.strip()]
                
                title = parts[0] if parts else "Bilinmeyen Ürün"
                
                # Parse price from text_content to avoid separated NavigableString issues
                price_match = re.search(r'([\d,.]+)\s*₺', text_content.replace(' | ', ''))
                if price_match:
                    raw_price = price_match.group(1).replace('.', '') # remove thousands separator if any
                    raw_price = raw_price.replace(',', '.')
                    price_val = float(raw_price)
                else:
                    price_val = 0.0
                
                # Improved volume extraction (e.g., 500 g, 1 L, 2.5 kg)
                volume_match = re.search(r'(\d+[.,]?\d*\s*(?:g|gr|gram|ml|l|lt|kg|adet))\b', title, re.IGNORECASE)
                volume = volume_match.group(1) if volume_match else ""
                
                # Simple brand extraction (usually the first word if it's all caps or followed by the product name)
                # For now, we'll keep it simple or leave it to the title
                brand = ""
                if " " in title:
                    potential_brand = title.split(" ")[0]
                    if potential_brand.isupper() or len(potential_brand) > 2:
                        brand = potential_brand

                # Extract image - ensure full URL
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
                
                if len(results) >= 10: # Limit to top 10 results
                    break
                    
    except Exception as e:
        print(f"Şok Scraping Error: {e}")
        
    return results

@app.get("/api/search", response_model=List[ProductResult])
async def search_market(q: str = Query(..., min_length=2)):
    """
    Getir ve Şok marketlerinde arama yapar.
    A101, Migros, Carrefour Next.js (marketfiyati) üzerinden çekilmektedir.
    """
    loop = asyncio.get_event_loop()
    sok_task = loop.run_in_executor(None, scrape_sok, q)
    getir_task = loop.run_in_executor(None, scrape_getir, q)
    
    sok_results, getir_results = await asyncio.gather(sok_task, getir_task)
    
    all_results = sok_results + getir_results
    return all_results

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
