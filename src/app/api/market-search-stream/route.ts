import { NextResponse } from 'next/server';
import { getSearchCache, setSearchCache } from '@/lib/search-cache';
import { marketDataDisabledResponse, marketDataEnabled } from '@/lib/market-data-gate';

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

type UnifiedProductResult = {
  id: string;
  title: string;
  brand?: string;
  market: string;
  price: number;
  volume?: string;
  unitPrice?: string;
  imageUrl?: string;
  url?: string;
  source: 'marketfiyati' | 'scraper' | 'cache';
};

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

const cleanResults = (rows: UnifiedProductResult[]) => {
  const dedup = new Map<string, UnifiedProductResult>();
  rows.forEach((item) => {
    const key = `${item.market.toLowerCase()}::${item.title.toLowerCase().trim()}`;
    const existing = dedup.get(key);
    if (!existing || item.price < existing.price) dedup.set(key, item);
  });
  return Array.from(dedup.values())
    .filter((item) => item.title?.trim().length >= 2)
    .sort((a, b) => a.price - b.price);
};

async function fetchMarketFiyati(q: string): Promise<UnifiedProductResult[]> {
  const res = await fetch('https://api.marketfiyati.org.tr/api/v2/search', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'user-agent': 'MakulMarketApp/1.0',
    },
    body: JSON.stringify({ keywords: q }),
    cache: 'no-store',
  });

  if (!res.ok) return [];
  const mfData = (await res.json()) as MarketFiyatiResponse;
  if (!mfData?.content?.length) return [];

  const out: UnifiedProductResult[] = [];
  mfData.content.forEach((item) => {
    item.productDepotInfoList.forEach((depot) => {
      if (!ALLOWED_MARKETS.includes(depot.marketAdi.toLowerCase())) return;
      const price = toSafeNumber(depot.price);
      if (!price) return;
      out.push({
        id: `${depot.marketAdi}-${item.id}`,
        title: item.title,
        brand: item.brand,
        volume: depot.unitPrice?.split('/')[1]?.trim() || '',
        market: depot.marketAdi.charAt(0).toUpperCase() + depot.marketAdi.slice(1),
        price,
        unitPrice: depot.unitPrice,
        imageUrl: normalizeImageUrl(item.imageUrl),
        url: `https://www.google.com/search?q=${encodeURIComponent(depot.marketAdi + ' ' + item.title)}`,
        source: 'marketfiyati',
      });
    });
  });

  return cleanResults(out);
}

async function fetchScraper(q: string): Promise<UnifiedProductResult[]> {
  const scraperBaseUrl = process.env.SCRAPER_SERVICE_URL || 'http://127.0.0.1:8000';
  const res = await fetch(`${scraperBaseUrl}/api/search?q=${encodeURIComponent(q)}`, { cache: 'no-store' });
  if (!res.ok) return [];
  const scraperData = (await res.json()) as ScraperResult[];
  if (!Array.isArray(scraperData) || !scraperData.length) return [];

  const out: UnifiedProductResult[] = [];
  scraperData.forEach((item) => {
    const price = toSafeNumber(item.price);
    if (!price) return;
    out.push({
      id: item.id,
      title: item.title,
      brand: item.brand,
      market: item.market,
      price,
      volume: item.volume,
      unitPrice: item.unitPrice,
      imageUrl: pickImageUrl(item),
      url: item.url,
      source: 'scraper',
    });
  });

  return cleanResults(out);
}

export async function GET(request: Request) {
  if (!marketDataEnabled()) return marketDataDisabledResponse();
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  if (q.length < 2) {
    return NextResponse.json({ error: 'Geçersiz arama terimi' }, { status: 400 });
  }

  const encoder = new TextEncoder();
  const write = (controller: ReadableStreamDefaultController, payload: unknown) => {
    controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
  };

  const stream = new ReadableStream({
    async start(controller) {
      write(controller, { type: 'start', query: q });

      const cached = getSearchCache(q);
      if (cached) {
        write(controller, {
          type: 'source',
          source: 'cache',
          count: cached.results.length,
          cachedAt: cached.cachedAt,
          results: cached.results,
        });
        write(controller, { type: 'done' });
        controller.close();
        return;
      }

      const combined: UnifiedProductResult[] = [];
      const wrappedFetch = async (
        source: 'marketfiyati' | 'scraper',
        promise: Promise<UnifiedProductResult[]>
      ) => {
        try {
          const results = await promise;
          combined.push(...results);
          write(controller, { type: 'source', source, count: results.length, results });
        } catch (error) {
          write(controller, {
            type: 'source_error',
            source,
            message: error instanceof Error ? error.message : 'Kaynak hatası',
          });
        }
      };

      await Promise.all([
        wrappedFetch('marketfiyati', fetchMarketFiyati(q)),
        wrappedFetch('scraper', fetchScraper(q)),
      ]);
      if (combined.length) {
        const dedup = new Map<string, UnifiedProductResult>();
        combined.forEach((item) => {
          const key = `${item.market.toLowerCase()}::${item.title.toLowerCase().trim()}`;
          const existing = dedup.get(key);
          if (!existing || item.price < existing.price) dedup.set(key, item);
        });
        setSearchCache(q, Array.from(dedup.values()).sort((a, b) => a.price - b.price));
      }

      write(controller, { type: 'done' });
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
