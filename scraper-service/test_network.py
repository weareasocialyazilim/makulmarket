import sys
import asyncio
from patchright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()
        
        # Listen to all XHR/Fetch requests to find the exact API endpoint
        page.on("response", lambda response: print(f"Response: {response.url} (Type: {response.request.resource_type})") if response.request.resource_type in ["xhr", "fetch"] else None)

        print("Fetching Getir...")
        try:
            await page.goto("https://getir.com/arama?q=s%C3%BCt", wait_until="networkidle", timeout=15000)
            await page.wait_for_timeout(3000)
        except Exception as e:
            print(f"Getir Timeout: {e}")

        print("\n\nFetching Şok...")
        try:
            await page.goto("https://www.sokmarket.com.tr/arama?q=s%C3%BCt", wait_until="networkidle", timeout=15000)
            await page.wait_for_timeout(3000)
        except Exception as e:
            print(f"Şok Timeout: {e}")
            
        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
