import { NextResponse, type NextRequest } from 'next/server';

const OPEN = ['/api/dish-draft', '/api/products', '/api/izmir'];

/**
 * Uçlar veri toplama ve bakım içindir, bu yüzden /api altı anahtarsız kapalıdır. Anahtar tanımlı değilse de kapalı kalır.
 * Üç istisnayı tarayıcı çağırır: /api/products ve /api/izmir yalnızca ürün ve açık fiyat listesi okur, /api/dish-draft kendi sınırlarını denetler ve varsayılan olarak kapalıdır.
 */
export function middleware(request: NextRequest) {
  if (OPEN.includes(request.nextUrl.pathname)) return NextResponse.next();
  const secrets = [process.env.CRON_SECRET, process.env.API_SECRET, process.env.SCRAPER_SECRET]
    .map((s) => (s ?? '').trim())
    .filter(Boolean);
  const header = request.headers.get('authorization') ?? '';
  const given = [
    header.startsWith('Bearer ') ? header.slice(7).trim() : '',
    (request.nextUrl.searchParams.get('secret') ?? '').trim(),
  ];
  if (secrets.some((s) => given.includes(s))) return NextResponse.next();
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

export const config = { matcher: '/api/:path*' };
