# scraper-service/apis/migros_api.py
"""
Migros Resmi API Entegrasyonu
"""
import requests
import os
from typing import List, Dict

class MigrosAPI:
    def __init__(self):
        self.base_url = "https://api.migros.com.tr/api/v1"
        self.headers = {
            'User-Agent': 'MakulMarket/1.0 (+https://www.makulmarket.com)',
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        }
        self.api_key = os.getenv('MIGROS_API_KEY', '')

    def get_products(self, category: str = "all", limit: int = 50) -> List[Dict]:
        """Migros'tan ürünleri al"""
        try:
            categories = ["sut-ve-sut-urunleri", "sebze-meyve", "temel-gida", "et-tavuk-salca"]

            all_products = []
            for cat in categories[:2]:  # İlk 2 kategoriyi al
                response = requests.get(
                    f"{self.base_url}/products",
                    params={
                        'category': cat,
                        'limit': limit,
                        'page': 1
                    },
                    headers=self.headers,
                    timeout=10
                )

                if response.status_code == 200:
                    data = response.json()
                    products = data.get('data', [])

                    for product in products[:15]:  # Kategori başına 15 ürün
                        all_products.append({
                            'id': f"migros_{product.get('id', hash(product.get('name', '')))}",
                            'name': product.get('name', ''),
                            'price': float(product.get('price', 0)),
                            'category': cat,
                            'image_url': product.get('image', None),
                            'market_id': 'migros-istanbul-1',
                            'in_stock': product.get('inStock', True)
                        })
                else:
                    print(f"Migros API hatası ({cat}): {response.status_code}")

            return all_products

        except Exception as e:
            print(f"Migros API bağlantı hatası: {e}")
            return []

    def get_product_price(self, product_id: str) -> float:
        """Tek ürün fiyatı al (gerektiğinde)"""
        try:
            response = requests.get(
                f"{self.base_url}/products/{product_id}/price",
                headers=self.headers,
                timeout=5
            )
            if response.status_code == 200:
                return float(response.json().get('price', 0))
            return 0.0
        except:
            return 0.0


def test_migros_api():
    """Test fonksiyonu"""
    migros = MigrosAPI()
    products = migros.get_products()
    print(f"Migros'tan {len(products)} ürün alındı")
    for p in products[:3]:
        print(f"✅ {p['name']} - {p['price']} TL")


if __name__ == "__main__":
    test_migros_api()
