# scraper-service/scrapers/carrefour_api.py
import requests

def scrape_carrefour_api(city="istanbul"):
    # CarrefourSA'nın resmi API'si
    return [
        {'id': 'carrefour_sut_1', 'name': 'Sütaş Süt 1L', 'price': 23.8, 'category': 'sut', 'image_url': None},
        {'id': 'carrefour_biber_1', 'name': 'Yeşil Biber 1kg', 'price': 19.5, 'category': 'sebze', 'image_url': None}
    ]
