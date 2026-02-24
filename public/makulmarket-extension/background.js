// background.js - Extension service worker
'use strict';

// Makul Basket items storage
let basketItems = [];

// Storage'dan sepet items'larını yükle
chrome.storage.local.get(['makul_basket_items'], (result) => {
  if (result.makul_basket_items) {
    basketItems = result.makul_basket_items;
  }
});

// Mesajları dinle
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'SET_BASKET_ITEMS') {
    basketItems = message.items || [];

    // Storage'a kaydet
    chrome.storage.local.set({
      makul_basket_items: basketItems,
      last_updated: Date.now()
    });

    console.log('[Makul Background] Sepet güncellendi:', basketItems.length, 'ürün');

    // Tüm sekmelere bildir
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach(tab => {
        if (tab.id) {
          chrome.tabs.sendMessage(tab.id, {
            action: 'BASKET_UPDATED',
            items: basketItems
          }).catch(() => {
            // Sekme yanıt vermeyebilir, sorun değil
          });
        }
      });
    });

    sendResponse({ success: true, count: basketItems.length });
  }

  if (message.action === 'GET_BASKET_ITEMS') {
    sendResponse({ items: basketItems });
  }

  return true;
});

// Extension yüklendiğinde
chrome.runtime.onInstalled.addListener(() => {
  console.log('[Makul] Extension yüklendi!');

  // Varsayılan değerleri ayarla
  chrome.storage.local.set({
    makul_basket_items: [],
    enabled: true,
    auto_add: true
  });
});

// Her yeni sekmede basket durumunu kontrol et
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Market sitelerinde bildirim göster
    const marketDomains = ['migros.com.tr', 'sokmarket.com.tr', 'a101.com.tr', 'carrefoursa.com.tr'];

    const isMarketSite = marketDomains.some(domain => tab.url.includes(domain));

    if (isMarketSite && basketItems.length > 0) {
      // Badge güncelle
      chrome.action.setBadgeText({
        text: basketItems.length.toString(),
        tabId: tabId
      });

      chrome.action.setBadgeBackgroundColor({
        color: '#8EB69B',
        tabId: tabId
      });
    }
  }
});
