from scrapling import StealthyFetcher
import json
import time

def check_getir():
    print("Fetching Getir...")
    page = StealthyFetcher.fetch("https://getir.com/arama/?q=süt", headless=True, network_idle=True)
    with open("getir_dump.html", "w", encoding="utf-8") as f:
        f.write(page.text)
    print("Getir HTML saved to getir_dump.html")

def check_sok():
    print("Fetching Şok...")
    # Şok search URL
    page = StealthyFetcher.fetch("https://www.sokmarket.com.tr/arama?q=s%C3%BCt", headless=True, network_idle=True)
    with open("sok_dump.html", "w", encoding="utf-8") as f:
        f.write(page.text)
    print("Şok HTML saved to sok_dump.html")

if __name__ == "__main__":
    check_getir()
    time.sleep(2)
    check_sok()
