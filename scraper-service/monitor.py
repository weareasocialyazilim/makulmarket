# scraper-service/monitor.py
"""
Scraper Sağlık İzleme Sistemi
Scraping başarısız olursa acil durum prosedürlerini tetikler
"""
import os
import sys
import time
import json
import requests
from datetime import datetime, timedelta
from pathlib import Path

# Config import
from config import API_CONFIG

class ScraperMonitor:
    def __init__(self):
        self.state_file = 'scraper_state.json'
        self.max_age_hours = 2  # Max 2 saat eski veri
        self.emergency_triggered = False

    def load_state(self) -> dict:
        """Önceki durumu yükle"""
        if os.path.exists(self.state_file):
            try:
                with open(self.state_file, 'r') as f:
                    return json.load(f)
            except:
                pass

        return {
            'last_scrape': None,
            'last_scrape_success': False,
            'product_count': 0,
            'error_count': 0,
            'last_error': None
        }

    def save_state(self, state: dict):
        """Durumu kaydet"""
        with open(self.state_file, 'w') as f:
            json.dump(state, f, indent=2)

    def check_scraper_health(self) -> bool:
        """Scraping sistemi sağlıklı mı kontrol et"""
        state = self.load_state()

        if not state['last_scrape']:
            print("⚠️ Hiç scraping yapılmamış!")
            return False

        last_scrape_time = datetime.fromisoformat(state['last_scrape'])
        age_hours = (datetime.now() - last_scrape_time).total_seconds() / 3600

        if age_hours > self.max_age_hours:
            print(f"⚠️ Son scraping {age_hours:.1f} saat önce - sistem sağlıksız!")
            return False

        if not state['last_scrape_success']:
            print("⚠️ Son scraping başarısız!")
            return False

        print(f"✅ Sistem sağlıklı - Son scraping: {age_hours:.1f} saat önce, {state['product_count']} ürün")
        return True

    def trigger_emergency_scraping(self):
        """Acil durum scraping'i tetikle"""
        if self.emergency_triggered:
            print("⏭️ Acil durum zaten tetiklendi, atlanıyor...")
            return

        self.emergency_triggered = True
        print("🚨 ACİL DURUM: Alternatif scraping yöntemleri deneniyor...")

        # 1. Yedek veri moduna geç
        self.activate_fallback_mode()

        # 2. Daha az agresif scraping dene
        self.run_gentle_scraping()

    def activate_fallback_mode(self):
        """Yedek veri modunu aktif et"""
        print("📦 Yedek veri modu aktive ediliyor...")

        try:
            # Frontend'e bildir
            response = requests.post(
                f"{API_CONFIG['base_url']}/api/fallback-mode",
                json={'active': True},
                headers={'Authorization': f"Bearer {API_CONFIG['secret']}"},
                timeout=10
            )
            if response.status_code == 200:
                print("✅ Yedek veri modu aktif!")
            else:
                print(f"⚠️ Fallback mode yanıtı: {response.status_code}")
        except Exception as e:
            print(f"❌ Fallback aktive hatası: {e}")

    def run_gentle_scraping(self):
        """Daha nazik scraping - daha az istek"""
        print("🛡️ Nazik scraping başlatılıyor...")

        try:
            # Alternatif URL'ler dene
            alt_urls = [
                'https://m.sokmarket.com.tr',  # Mobil site
                'https://m.a101.com.tr',       # Mobil site
            ]

            for url in alt_urls:
                print(f"🔄 Deneniyor: {url}")
                # Basit GET isteği
                response = requests.get(url, timeout=10)
                if response.status_code == 200:
                    print(f"✅ {url} erişilebilir")

        except Exception as e:
            print(f"❌ Nazik scraping hatası: {e}")

        # Son çare: Manuel müdahale gerekli
        print("📧 Uyarı: Manuel kontrol gerekebilir!")
        self.send_alert()

    def send_alert(self):
        """Uyarı gönder (email/slack webhook)"""
        alert_webhook = os.getenv('ALERT_WEBHOOK')

        if not alert_webhook:
            print("⚠️ Uyarı webhook ayarlanmamış, e-posta gönderilemiyor")
            return

        message = {
            'text': '🚨 MakulMarket Scraper Uyarısı!',
            'blocks': [
                {
                    'type': 'header',
                    'text': {'type': 'plain_text', 'text': '⚠️ Scraper Sistemi Uyarısı'}
                },
                {
                    'type': 'section',
                    'text': {
                        'type': 'mrkdwn',
                        'text': f'*Problem:* Scraper {self.max_age_hours}+ saattir çalışmıyor\n*Son hata:* {self.load_state().get("last_error", "Bilinmiyor")}'
                    }
                }
            ]
        }

        try:
            requests.post(alert_webhook, json=message, timeout=10)
            print("✅ Uyarı gönderildi!")
        except Exception as e:
            print(f"❌ Uyarı gönderim hatası: {e}")

    def record_scrape_result(self, success: bool, product_count: int = 0, error: str = None):
        """Scraping sonucunu kaydet"""
        state = self.load_state()

        state['last_scrape'] = datetime.now().isoformat()
        state['last_scrape_success'] = success
        state['product_count'] = product_count

        if error:
            state['error_count'] = state.get('error_count', 0) + 1
            state['last_error'] = error

        # Başarılı olursa error sayısını sıfırla
        if success:
            state['error_count'] = 0
            state['last_error'] = None
            self.emergency_triggered = False  # Emergency'yi resetle

        self.save_state(state)
        print(f"📊 Durum kaydedildi: {'✅ BAŞARILI' if success else '❌ BAŞARISIZ'} - {product_count} ürün")


def main():
    monitor = ScraperMonitor()

    print("🔍 Scraper sağlık kontrolü başlatılıyor...")
    print(f"⏰ Zaman: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

    # Sağlık kontrolü
    is_healthy = monitor.check_scraper_health()

    if not is_healthy:
        print("\n🚨 Sağlık kontrolü BAŞARISIZ!")
        monitor.trigger_emergency_scraping()
        sys.exit(1)
    else:
        print("\n✅ Tüm sistemler çalışıyor!")
        sys.exit(0)


if __name__ == "__main__":
    main()
