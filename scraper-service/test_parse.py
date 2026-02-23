from bs4 import BeautifulSoup
import json
import re

with open("sok_dump.html", "r", encoding="utf-8") as f:
    html = f.read()

soup = BeautifulSoup(html, "html.parser")
products = []

price_elements = soup.find_all(string=re.compile(r"₺"))
for el in price_elements:
    print(f"el.strip() => '{el.strip()}'")
    price_text = el.strip()
    price_match = re.search(r'[\d,.]+', price_text)
    print("Match:", price_match.group() if price_match else "None")
    
    card = el.parent
    for _ in range(5):
        if card and card.name != 'body':
            if card.find("img"): break
            card = card.parent
    
    if card and card.name != 'body' and card not in [p['element'] for p in products]:
        text_content = card.get_text(separator=" ", strip=True)
        print(f"Card get_text => '{text_content}'")
        
        # Another matching strategy
        alt_match = re.search(r'([\d,.]+)\s*₺', text_content.replace(' ', ''))
        print("Alt Match:", alt_match.group(1) if alt_match else "None")
        print("---")
        products.append({"element": card})

