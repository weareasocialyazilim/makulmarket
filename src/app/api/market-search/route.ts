import { NextResponse } from 'next/server';
import { getSearchCache, setSearchCache } from '@/lib/search-cache';
import { marketDataDisabledResponse, marketDataEnabled } from '@/lib/market-data-gate';

// marketfiyati.org.tr'den gelecek raw data'nın tipi
interface MarketFiyatiResponse {
    numberOfFound: number;
    content: Array<{
        id: string;
        title: string;
        brand: string;
        imageUrl: string;
        productDepotInfoList: Array<{
            marketAdi: string;
            price: number;
            unitPrice: string;
        }>;
    }>;
}

interface ScraperResult {
    id: string;
    title: string;
    market: string;
    price: number;
    brand?: string;
    volume?: string;
    unitPrice?: string;
    imageUrl?: string;
    image_url?: string;
    image?: string;
    url?: string;
}

// Tüm verilerin birleştirileceği standart arayüz
export interface UnifiedProductResult {
    id: string;
    title: string;
    brand?: string;
    market: string;
    price: number;
    volume?: string;
    unitPrice?: string;
    imageUrl?: string;
    url?: string;
    source: 'marketfiyati' | 'scraper';
}

const ALLOWED_MARKETS = ['a101', 'carrefour', 'migros'];

const normalizeImageUrl = (raw?: string) => {
    const value = (raw || '').trim();
    if (!value) return '';
    if (value.startsWith('http://') || value.startsWith('https://')) return value;
    if (value.startsWith('//')) return `https:${value}`;
    if (value.startsWith('/')) return `https://api.marketfiyati.org.tr${value}`;
    return '';
};

const pickImageUrl = (item: ScraperResult) =>
    normalizeImageUrl(item.imageUrl) ||
    normalizeImageUrl(item.image_url) ||
    normalizeImageUrl(item.image);

const toSafeNumber = (v: unknown) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : 0;
};

export async function GET(request: Request) {
    if (!marketDataEnabled()) return marketDataDisabledResponse();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');

    if (!q || q.length < 2) {
        return NextResponse.json({ error: 'Geçersiz arama terimi' }, { status: 400 });
    }

    const cached = getSearchCache(q);
    if (cached) {
        return NextResponse.json({ results: cached.results, meta: { cached: true, cachedAt: cached.cachedAt } });
    }

    try {
        // 1. ADIM: marketfiyati.org.tr (A101, Migros, Carrefour)
        const marketFiyatiPromise = fetch('https://api.marketfiyati.org.tr/api/v2/search', {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                'user-agent': 'MakulMarketApp/1.0',
            },
            body: JSON.stringify({ keywords: q }),
            // Next.js caching mekanizmasını bypass etmek için
            cache: 'no-store'
        }).then(res => res.ok ? res.json() as Promise<MarketFiyatiResponse> : null).catch(() => null);

        // 2. ADIM: Python Scraper Servisi (Getir, Şok) - Dışarıdan veya Lokalden erişim
        const scraperBaseUrl = process.env.SCRAPER_SERVICE_URL || 'http://127.0.0.1:8000';
        const scraperPromise = fetch(`${scraperBaseUrl}/api/search?q=${encodeURIComponent(q)}`, {
            cache: 'no-store'
        }).then(res => res.ok ? res.json() as Promise<ScraperResult[]> : []).catch(() => []);

        // İki kaynağı aynı anda (paralel) bekle
        const [mfData, scraperData] = await Promise.all([marketFiyatiPromise, scraperPromise]);

        const unifiedResults: UnifiedProductResult[] = [];

        // marketfiyati.org.tr verilerini ayrıştır (BİM ve Tarım Kredi dışlanacak)
        if (mfData && mfData.content) {
            mfData.content.forEach(item => {
                item.productDepotInfoList.forEach(depot => {
                    // Sadece izin verilen 3 market
                    if (ALLOWED_MARKETS.includes(depot.marketAdi.toLowerCase())) {
                        const price = toSafeNumber(depot.price);
                        if (!price) return;
                        unifiedResults.push({
                            id: `${depot.marketAdi}-${item.id}`,
                            title: item.title,
                            brand: item.brand,
                            volume: depot.unitPrice?.split('/')[1]?.trim() || "", // e.g. "Kg" or "Adet"
                            market: depot.marketAdi.charAt(0).toUpperCase() + depot.marketAdi.slice(1),
                            price,
                            unitPrice: depot.unitPrice,
                            imageUrl: normalizeImageUrl(item.imageUrl),
                            url: `https://www.google.com/search?q=${encodeURIComponent(depot.marketAdi + ' ' + item.title)}`, // Fallback deep search
                            source: 'marketfiyati'
                        });
                    }
                });
            });
        }

        // Scraper (Getir, Şok) verilerini ayrıştır
        if (scraperData && scraperData.length > 0) {
            scraperData.forEach(item => {
                const price = toSafeNumber(item.price);
                if (!price) return;
                unifiedResults.push({
                    id: item.id,
                    title: item.title,
                    brand: item.brand,
                    market: item.market,
                    price,
                    volume: item.volume,
                    unitPrice: item.unitPrice,
                    imageUrl: pickImageUrl(item),
                    url: item.url,
                    source: 'scraper'
                });
            });
        }

        // Tekilleştir: aynı market + aynı başlık için en düşük fiyatlı satırı koru.
        const dedup = new Map<string, UnifiedProductResult>();
        unifiedResults.forEach((item) => {
            const key = `${item.market.toLowerCase()}::${item.title.toLowerCase().trim()}`;
            const existing = dedup.get(key);
            if (!existing || item.price < existing.price) dedup.set(key, item);
        });
        const cleanedResults = Array.from(dedup.values())
            .filter((item) => item.title?.trim().length >= 2)
            .sort((a, b) => a.price - b.price);

        setSearchCache(q, cleanedResults);
        return NextResponse.json({ results: cleanedResults, meta: { cached: false } });

    } catch (error) {
        console.error('Unified API Error:', error);
        return NextResponse.json({ error: 'Veriler getirilirken bir hata oluştu' }, { status: 500 });
    }
}
