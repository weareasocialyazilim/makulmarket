// content.js - Market sitelerinde otomatik sepet doldurma
'use strict';

// Makul Market'ten gelen sepet items
let makulBasketItems = [];

// Extension storage'dan sepet items'larını al
chrome.storage.local.get(['makul_basket_items'], (result) => {
  if (result.makul_basket_items && result.makul_basket_items.length > 0) {
    makulBasketItems = result.makul_basket_items;
    console.log('[Makul] Sepet items alındı:', makulBasketItems);

    // Sayfa yüklendikten sonra ürünleri ekle
    setTimeout(() => {
      autoAddToCart();
    }, 2000);
  }
});

// Storage değişikliklerini dinle
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.makul_basket_items) {
    makulBasketItems = changes.makul_basket_items.newValue || [];
    console.log('[Makul] Sepet güncellendi:', makulBasketItems);

    if (makulBasketItems.length > 0) {
      autoAddToCart();
    }
  }
});

async function autoAddToCart() {
  const hostname = window.location.hostname;

  if (hostname.includes('migros')) {
    await addToMigrosCart();
  } else if (hostname.includes('sokmarket')) {
    await addToSokCart();
  } else if (hostname.includes('a101')) {
    await addToA101Cart();
  } else if (hostname.includes('carrefour')) {
    await addToCarrefourCart();
  }
}

async function addToMigrosCart() {
  console.log('[Makul] Migros sepete ekleme başladı...');

  for (const itemId of makulBasketItems) {
    try {
      // Arama kutusuna ürün adını gir
      const searchInput = document.querySelector('input[type="search"]') ||
                         document.querySelector('input[name="search"]') ||
                         document.querySelector('.search-input');

      if (searchInput) {
        searchInput.value = itemId;
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        searchInput.dispatchEvent(new Event('change', { bubbles: true }));

        // Arama sonuçlarını bekle
        await sleep(1500);

        // İlk ürünü sepete ekle
        const addButton = document.querySelector('[data-testid="add-to-cart"]') ||
                          document.querySelector('.add-to-cart') ||
                          document.querySelector('.sepete-ekle');

        if (addButton) {
          addButton.click();
          console.log('[Makul] Ürün eklendi:', itemId);
          await sleep(500);
        }
      }
    } catch (e) {
      console.error('[Makul] Eklerken hata:', e);
    }
  }
}

async function addToSokCart() {
  console.log('[Makul] Şok sepete ekleme başladı...');

  for (const itemId of makulBasketItems) {
    try {
      // Şok'un arama inputunu bul
      const searchInput = document.querySelector('input[placeholder*="ara"]') ||
                         document.querySelector('.search-input');

      if (searchInput) {
        searchInput.value = itemId;
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));

        await sleep(1500);

        // İlk ürün sonucunu bul ve sepete ekle
        const firstProduct = document.querySelector('.product-card, .product-item');
        if (firstProduct) {
          const addBtn = firstProduct.querySelector('.add-to-cart, .sepete-ekle');
          if (addBtn) {
            addBtn.click();
            console.log('[Makul] Şok ürün eklendi:', itemId);
            await sleep(500);
          }
        }
      }
    } catch (e) {
      console.error('[Makul] Şok eklerken hata:', e);
    }
  }
}

async function addToA101Cart() {
  console.log('[Makul] A101 sepete ekleme başladı...');

  for (const itemId of makulBasketItems) {
    try {
      // A101 arama kutusu
      const searchInput = document.querySelector('input[data-testid="search-input"]') ||
                         document.querySelector('.search-input');

      if (searchInput) {
        searchInput.value = itemId;
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));

        await sleep(1500);

        // A101 sepete ekle butonu
        const addButton = document.querySelector('.add-to-cart, .sepete-ekle, [class*="addToCart"]');
        if (addButton) {
          addButton.click();
          console.log('[Makul] A101 ürün eklendi:', itemId);
          await sleep(500);
        }
      }
    } catch (e) {
      console.error('[Makul] A101 eklerken hata:', e);
    }
  }
}

async function addToCarrefourCart() {
  console.log('[Makul] Carrefour sepete ekleme başladı...');

  for (const itemId of makulBasketItems) {
    try {
      const searchInput = document.querySelector('input[type="search"]') ||
                         document.querySelector('.search-bar input');

      if (searchInput) {
        searchInput.value = itemId;
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));

        await sleep(1500);

        const addButton = document.querySelector('[data-testid="add-to-cart-button"]') ||
                         document.querySelector('.add-to-cart');
        if (addButton) {
          addButton.click();
          console.log('[Makul] Carrefour ürün eklendi:', itemId);
          await sleep(500);
        }
      }
    } catch (e) {
      console.error('[Makul] Carrefour eklerken hata:', e);
    }
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
