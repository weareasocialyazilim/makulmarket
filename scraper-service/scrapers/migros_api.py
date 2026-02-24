# scraper-service/scrapers/migros_api.py
import requests

def scrape_migros_api(city="istanbul"):
    # Migros'un resmi API'si (gerçek endpoint buraya gelecek)
    # Şu an mock veri
    return [
        {'id': 'migros_sut_1', 'name': 'Pınar Süt 1L', 'price': 24.5, 'category': 'sut', 'image_url': None},
        {'id': 'migros_domates_1', 'name': 'Domates 1kg', 'price': 21.0, 'category': 'sebze', 'image_url': None}
    ]
