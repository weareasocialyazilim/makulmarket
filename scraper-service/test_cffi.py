from curl_cffi import requests
import json
import re

print("Testing Getir with curl_cffi...")
try:
    # Removed trailing slash in /arama/
    r_getir = requests.get("https://getir.com/arama?q=s%C3%BCt", impersonate="chrome120", timeout=10)
    print(f"Getir Status: {r_getir.status_code}")
    if r_getir.status_code == 200:
        with open("getir_cffi.html", "w", encoding="utf-8") as f:
            f.write(r_getir.text)
        print("Getir HTML saved")
except Exception as e:
    print(f"Getir Error: {e}")

print("Testing Şok with curl_cffi...")
try:
    r_sok = requests.get("https://www.sokmarket.com.tr/arama?q=s%C3%BCt", impersonate="chrome120", timeout=10)
    print(f"Şok Status: {r_sok.status_code}")
    if r_sok.status_code == 200:
        match = re.search(r'<script id="__NEXT_DATA__" type="application/json">(.+?)</script>', r_sok.text, flags=re.DOTALL)
        if match:
            print("Found __NEXT_DATA__ in Şok!")
            data = json.loads(match.group(1))
            # Just print the root keys
            print("Şok keys:", data.keys())
            
            # Usually data['props']['pageProps']['initialState'] etc. Let's dump the whole json to disk
            with open("sok_next_data.json", "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            print("Saved Şok JSON to sok_next_data.json")
        else:
            print("No __NEXT_DATA__ found in Şok")
except Exception as e:
    print(f"Şok Error: {e}")
