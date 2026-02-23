from scrapling import StealthyFetcher
import time

print("Fetching Getir with StealthyFetcher...")
# fetch returns a Response object which has `.page` property (the underlying browser page).
# However `.page` might be closed if we just use StealthyFetcher.fetch. Let's use it as a context manager if possible.
# Actually scrapling's StealthyFetcher is meant to bypass this. Let's start a stealth session.
from scrapling import StealthyFetcher

fetcher = StealthyFetcher

page = fetcher.fetch("https://getir.com", headless=True)
if hasattr(page, 'playwright_page') and page.playwright_page:
    page.playwright_page.screenshot(path="getir_stealth.png")
    print("Screenshot saved to getir_stealth.png")
else:
    print("Could not get underlying playwright page. Dumping body snippet:")
    print(page.text[:200])

