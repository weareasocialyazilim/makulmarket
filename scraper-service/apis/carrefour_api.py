# scraper-service/apis/carrefour_api.py
"""
CarrefourSA Resmi API Entegrasyonu
"""
import requests
import os
from typing import List, Dict

class CarrefourAPI:
    def __init__(self):
        self.base_url = "https://www.carrefoursa.com/api"
        self.headers = {
            'User-Agent': 'MakulMarket/1.0 (+https://www.makulmarket.com)',
            'Accept': 'application/json',
            'Referer': 'https://www.carrefoursa.com.tr'
        }
        self.api_key = os.getenv('CARREFOUR_API_KEY', '')

    def get_products(self, query: str = "", limit: int = 30) -> List[Dict]:
        """Carrefour'dan ürünleri al"""
        try:
            # Popüler aramalarla ürün al
            queries = ["süt", "domates", "ekmek", "yumurta", "elma"]

            all_products = []
            for q in queries[:3]:  # İlk 3 aramayı dene
                response = requests.get(
                    f"{self.base_url}/search",
                    params={
                        'query': q,
                        'limit': limit
                    },
                    headers=self.headers,
                    timeout=10
                )

                if response.status_code == 200:
                    data = response.json()
                    products = data.get('products', [])

                    for product in products[:10]:  # Arama başına 10 ürün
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
                            'image_url': product.get('image', None),
                            'market_id': 'carrefour-istanbul-1',
                            'in_stock': product.get('available', True)
                        })
                else:
                    print(f"Carrefour API hatası ({q}): {response.status_code}")

            return all_products

        except Exception as e:
            print(f"Carrefour API bağlantı hatası: {e}")
            return []

    def get_category_products(self, category_id: str) -> List[Dict]:
        """Kategoriye göre ürünler"""
        try:
            response = requests.get(
                f"{self.base_url}/category-products",
                params={'categoryId': category_id, 'limit': 30},
                headers=self.headers,
                timeout=10
            )

            if response.status_code == 200:
                data = response.json()
                products = data.get('products', [])

                return [{
                    'id': f"carrefour_{p.get('code', hash(p.get('name', '')))}",
                    'name': p.get('name', ''),
                    'price': float(p.get('price', {}).get('value', 0)),
                    'category': category_id,
                    'image_url': p.get('image', None),
                    'market_id': 'carrefour-istanbul-1',
                    'in_stock': p.get('available', True)
                } for p in products[:15]]
            return []
        except Exception as e:
            print(f"Carrefour category hatası: {e}")
            return []


def test_carrefour_api():
    """Test fonksiyonu"""
    carrefour = CarrefourAPI()
    products = carrefour.get_products()
    print(f"Carrefour'dan {len(products)} ürün alındı")
    for p in products[:3]:
        print(f"✅ {p['name']} - {p['price']} TL")


if __name__ == "__main__":
    test_carrefour_api()
