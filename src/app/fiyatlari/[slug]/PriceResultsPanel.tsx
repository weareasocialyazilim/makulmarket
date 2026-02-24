"use client";

import { useEffect, useMemo, useState } from "react";
import { formatTRY } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type SearchResult = {
  id: string;
  title: string;
  brand?: string;
  market: string;
  price: number;
  volume?: string;
  unitPrice?: string;
  imageUrl?: string;
  url?: string;
};

type SearchResponse = {
  results?: SearchResult[];
  meta?: { cached?: boolean; cachedAt?: number };
  error?: string;
};

export default function PriceResultsPanel({ query }: { query: string }) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [cachedAt, setCachedAt] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/market-search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const data = (await res.json()) as SearchResponse;
        if (!res.ok) throw new Error(data?.error || "Fiyat verisi alınamadı.");
        setResults(Array.isArray(data.results) ? data.results.slice(0, 16) : []);
        setCachedAt(typeof data.meta?.cachedAt === "number" ? data.meta.cachedAt : Date.now());
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") return;
        setError(e instanceof Error ? e.message : "Bilinmeyen hata");
      } finally {
        setIsLoading(false);
      }
    };
    run();
    return () => controller.abort();
  }, [query]);

  const bestPrice = useMemo(() => {
    if (!results.length) return null;
    return Math.min(...results.map((r) => Number(r.price) || 0).filter((p) => p > 0));
  }, [results]);

  return (
    <section className="mt-5 rounded-3xl border bg-card p-5 sm:p-7 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg sm:text-xl font-black">Canlı Fiyat Sonuçları</h2>
        {cachedAt && (
          <p className="text-[11px] sm:text-xs text-muted-foreground font-semibold">
            Son güncelleme: {new Date(cachedAt).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
          </p>
        )}
      </div>

      {isLoading && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="rounded-2xl border p-3 space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-4 w-28" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && error && (
        <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3">
          <p className="text-sm font-semibold text-destructive">{error}</p>
        </div>
      )}

      {!isLoading && !error && results.length === 0 && (
        <div className="mt-4 rounded-xl border p-3">
          <p className="text-sm font-semibold text-muted-foreground">
            Bu ürün için henüz sonuç bulunamadı. Ana sayfadan farklı bir terimle tekrar deneyin.
          </p>
        </div>
      )}

      {!isLoading && !error && results.length > 0 && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {results.map((item) => {
            const isBest = bestPrice !== null && Number(item.price) === bestPrice;
            return (
              <article key={item.id} className="rounded-2xl border p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11px] font-black uppercase tracking-wide text-primary">{item.market}</p>
                  {isBest && (
                    <span className="rounded-full bg-emerald-100 text-emerald-700 px-2 py-0.5 text-[10px] font-black">
                      En İyi Fiyat
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm font-black leading-snug">{item.title}</p>
                <p className="mt-1 text-xl font-black text-primary">{formatTRY(item.price)}</p>
                <p className="text-xs text-muted-foreground font-semibold">
                  {item.unitPrice || (item.volume ? `Birim: ${item.volume}` : "Birim bilgi yok")}
                </p>
                {item.url && (
                  <Button asChild size="sm" className="mt-3 h-8 text-xs font-black">
                    <a href={item.url} target="_blank" rel="noreferrer">
                      Markete Git
                    </a>
                  </Button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

