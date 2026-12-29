import { NextResponse, type NextRequest } from 'next/server';
import { createDailyLimit } from '@/lib/daily-limit';
import { askForDish, dishProvider } from '@/lib/dish-ai';
import { catalog, normalize, type OwnDish } from '@/lib/makul';
import { cleanDishName, toDraft } from '@/lib/makul/dish-draft';

export const maxDuration = 30;

const take = createDailyLimit(10, Math.max(0, Number(process.env.AI_DISH_DAILY_LIMIT ?? 200) || 0));
/** Aynı yemek için ikinci kez para harcanmaz. "Yemek değil" yanıtı da saklanır */
const cache = new Map<string, OwnDish | null>();
const MAX_CACHE = 500;

const reply = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/** Middleware'de açık olan tek uç. Kapalıysa yokmuş gibi davranır */
export async function POST(request: NextRequest) {
  const provider = dishProvider();
  if (!provider) return reply({ error: 'off' }, 404);

  // Yalnızca kendi sayfamızdan gelen istekler. JSON türü, başka sitenin formla istek atmasını da engeller
  const origin = request.headers.get('origin');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get('host')) return reply({ error: 'origin' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({ error: 'type' }, 415);
  if (Number(request.headers.get('content-length') ?? Infinity) > 500) return reply({ error: 'size' }, 413);

  const body: unknown = await request.json().catch(() => null);
  const name = cleanDishName((body as { name?: unknown } | null)?.name);
  if (!name) return reply({ error: 'name' }, 400);

  const key = normalize(name);
  if (!cache.has(key)) {
    if (!take(request.headers.get('x-real-ip') ?? 'bilinmiyor')) return reply({ error: 'limit' }, 429);
    try {
      const draft = toDraft(name, await askForDish(provider, name), catalog);
      if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value!);
      cache.set(key, draft);
    } catch (e) {
      console.error('dish-draft', e instanceof Error ? e.message : 'bilinmeyen hata');
      return reply({ error: 'provider' }, 502);
    }
  }
  const draft = cache.get(key);
  return draft ? reply({ draft: { ...draft, name } }) : reply({ error: 'not-a-dish' }, 422);
}
