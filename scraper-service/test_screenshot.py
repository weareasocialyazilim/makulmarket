import sys
import asyncio
from patchright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()
        
        print("Fetching Getir...")
        await page.goto("https://getir.com/arama/?q=süt", wait_until="networkidle")
        await page.screenshot(path="getir.png")
        print("Getir screenshot saved")
        
        print("Fetching Şok...")
        await page.goto("https://www.sokmarket.com.tr/arama?q=s%C3%BCt", wait_until="networkidle")
        await page.screenshot(path="sok.png")
        print("Şok screenshot saved")
        
        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
