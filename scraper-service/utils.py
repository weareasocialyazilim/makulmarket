# scraper-service/utils.py
import random
import time
import os
from typing import Optional
from fake_useragent import UserAgent

# User-Agent rotasyonu
ua = UserAgent()

def get_random_user_agent() -> str:
    """Rastgele User-Agent döndürür"""
    return ua.random

def get_random_headers() -> dict:
    """Rastgele HTTP başlıkları döndürür"""
    return {
        'User-Agent': get_random_user_agent(),
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Cache-Control': 'max-age=0',
    }

def random_delay(min_sec: float = 1.0, max_sec: float = 3.0) -> None:
    """Rastgele bekleme süresi ekler"""
    delay = random.uniform(min_sec, max_sec)
    time.sleep(delay)

def random_scroll(page) -> None:
    """Sayfayı rastgele scroll eder"""
    async def _scroll():
        await page.evaluate("""
            async () => {
                const delay = ms => new Promise(r => setTimeout(r, ms));
                for (let i = 0; i < 5; i++) {
                    window.scrollBy(0, Math.random() * 300);
                    await delay(500 + Math.random() * 1000);
                }
            }
        """)
    return _scroll()

def rotate_proxy() -> Optional[str]:
    """Proxy rotasyonu - proxy kullanılıyorsa"""
    from config import PROXY_CONFIG

    if not PROXY_CONFIG['enabled']:
        return None

    proxies = PROXY_CONFIG['proxy_list']
    if not proxies or not any(proxies):
        return None

    return random.choice([p for p in proxies if p])

def clean_price(price_text: str) -> Optional[float]:
    """Fiyat textini temizler ve float döndürür"""
    if not price_text:
        return None

    # TL, ₺, boşlukları kaldır
    cleaned = price_text.replace('TL', '').replace('₺', '').replace(',', '.').strip()

    # Sadece sayıları al
    import re
    match = re.search(r'[\d.]+', cleaned)

    if not match:
        return None

    try:
        price = float(match.group())
        if price <= 0 or price > 50000:  # Mantıksız fiyatları filtrele
            return None
        return price
    except:
        return None

def clean_product_name(name: str) -> str:
    """Ürün adını temizler"""
    if not name:
        return ''

    # Fazla boşlukları kaldır
    name = ' '.join(name.split())

    # Max uzunluk
    if len(name) > 150:
        name = name[:150]

    return name.strip()

def generate_product_id(market: str, name: str) -> str:
    """Benzersiz ürün ID'si oluşturur"""
    import re

    # Özel karakterleri kaldır, alt tire ile değiştir
    clean_name = re.sub(r'[^a-zA-Z0-9ğüşöçİĞÜŞÖÇ]', '_', name.lower())
    clean_name = re.sub(r'_+', '_', clean_name)  # Ardışık alt tireleri birleştir
    clean_name = clean_name.strip('_')[:40]  # Max 40 karakter

    return f"{market}_{clean_name}"

class ScraperLogger:
    """Scraper için basit logger"""

    def __init__(self, name: str = 'scraper'):
        self.name = name

    def info(self, message: str):
        print(f"ℹ️  [{self.name}] {message}")

    def success(self, message: str):
        print(f"✅ [{self.name}] {message}")

    def warning(self, message: str):
        print(f"⚠️  [{self.name}] {message}")

    def error(self, message: str):
        print(f"❌ [{self.name}] {message}")

    def debug(self, message: str):
        if os.getenv('DEBUG', '').lower() == 'true':
            print(f"🔍 [{self.name}] {message}")
