# scraper-service/config.py
import os

# Market konfigürasyonları
MARKETS = {
    'sok': {
        'url': 'https://www.sokmarket.com.tr',
        'enabled': True,
        'use_api': False,
        'selectors': {
            'category': 'a[href*="kategori"], nav a, .menu a',
            'product': 'a[href*="/urun/"], .product a, .item a',
            'name': 'h1, .product-name, .product-title, h1.title',
            'price': '.price, .current-price, .product-price, .sales-price',
            'image': 'img[data-testid="product-image"], .product-image img, .product img'
        }
    },
    'a101': {
        'url': 'https://www.a101.com.tr',
        'enabled': True,
        'use_api': False,
        'selectors': {
            'category': '.category-link, nav a',
            'product': '.product-item a, .product a',
            'name': '.name, .product-name, h1',
            'price': '.current-price, .price, .sales-price',
            'image': '.product-image img, .image img'
        }
    },
    'migros': {
        'url': 'https://www.migros.com.tr',
        'enabled': False,  # API kullan
        'use_api': True,
        'api_url': 'https://api.migros.com.tr/products'  # Gerçek API endpoint
    },
    'carrefour': {
        'url': 'https://www.carrefoursa.com.tr',
        'enabled': False,  # API kullan
        'use_api': True,
        'api_url': 'https://api.carrefoursa.com.tr/products'  # Gerçek API endpoint
    }
}

# Scraping ayarları
SCRAPER_CONFIG = {
    'max_categories': 5,
    'max_products_per_category': 10,
    'request_timeout': 30000,
    'page_load_delay': 2000,
    'min_price': 1,
    'max_price': 10000
}

# Proxy ayarları
PROXY_CONFIG = {
    'enabled': os.getenv('USE_PROXY', 'false').lower() == 'true',
    'proxy_list': [
        os.getenv('PROXY_URL', ''),
    ],
    'rotate': True
}

# API ayarları
API_CONFIG = {
    'base_url': os.getenv('API_BASE_URL', 'http://localhost:3000'),
    'secret': os.getenv('SCRAPER_SECRET', 'super_strong_secret_2026'),
    'timeout': 60
}

# Kategori eşleştirme
CATEGORY_MAP = {
    'sut': ['süt', 'yoğurt', 'peynir', 'krema', 'tereyağ', 'lor'],
    'sebze': ['domates', 'salatalık', 'patates', 'soğan', 'biber', 'sarımsak', 'maydanoz', 'marul', 'lahana', 'havuç'],
    'meyve': ['elma', 'muz', 'portakal', 'armut', 'üzüm', 'karpuz', 'kavun', 'şeftali', 'kiraz'],
    'ekmek': ['ekmek', 'simit', 'poğaça', 'simit'],
    'yumurta': ['yumurta'],
    'tahil': ['makarna', 'pirinç', 'un', 'bulgur', 'knk', 'şehriye'],
    'yag': ['zeytin', 'zeytinyağ', 'ayçiçek', 'aycicek', 'tereyağ', 'margarin'],
    'icecek': ['kola', 'fanta', 'sprite', 'meyve suyu', 'su', 'çay', 'kahve', 'gazlı'],
    'atistirmalik': ['bisküvi', 'çikolata', 'cikolata', 'kraker', 'ceviz', 'fındık', 'fıstık'],
    'deterjan': ['deterjan', 'sabun', 'shampoo', 'şampuan', 'yumuşatıcı'],
    'genel': []  # Hiçbirine uymuyorsa
}

def get_category(product_name: str) -> str:
    """Ürün adından kategori tahmini"""
    name_lower = product_name.lower()

    for category, keywords in CATEGORY_MAP.items():
        if category == 'genel':
            continue
        if any(keyword in name_lower for keyword in keywords):
            return category

    return 'genel'
