import sys
from scrapling import StealthyFetcher

print("Fetching Getir...")
page_getir = StealthyFetcher.fetch("https://getir.com/arama/?q=süt", headless=True, network_idle=True)
with open("getir_dump.html", "w", encoding="utf-8") as f:
    f.write(page_getir.body.decode('utf-8') if isinstance(page_getir.body, bytes) else str(page_getir.body))

print("Fetching Şok...")
page_sok = StealthyFetcher.fetch("https://www.sokmarket.com.tr/arama?q=s%C3%BCt", headless=True, network_idle=True)
with open("sok_dump.html", "w", encoding="utf-8") as f:
    f.write(page_sok.body.decode('utf-8') if isinstance(page_sok.body, bytes) else str(page_sok.body))

print("Dumping finished.")
