// src/app/api/ingest/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(req: NextRequest) {
  const SCRAPER_SECRET = process.env.SCRAPER_SECRET;
  const authHeader = req.headers.get('authorization');
  if (!SCRAPER_SECRET || authHeader !== `Bearer ${SCRAPER_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = getSupabase();
    const { products, market_id } = await req.json();

    if (!Array.isArray(products) || !products.length || products.length > 1000 || typeof market_id !== 'string') {
      return NextResponse.json({ error: 'Eksik veri' }, { status: 400 });
    }

    // Ürünleri upsert et
    const { error: productError } = await supabase
      .from('products')
      .upsert(
        products.map((p: any) => ({
          id: p.id,
          name: p.name,
          category: p.category || null,
          image_url: p.image_url || null,
        })),
        { onConflict: 'id' }
      );

    if (productError) throw productError;

    // Fiyatları upsert et
    const { error: priceError } = await supabase
      .from('prices')
      .upsert(
        products.map((p: any) => ({
          product_id: p.id,
          market_id,
          price: p.price,
          unit_price: p.unit_price || null,
          in_stock: p.in_stock !== false,
          delivery_time_min: p.delivery_time_min || null,
          scraped_at: new Date().toISOString(),
        })),
        { onConflict: 'product_id,market_id' }
      );

    if (priceError) throw priceError;

    return NextResponse.json({ success: true, count: products.length });

  } catch (error) {
    console.error('Veri alma hatası:', error);
    return NextResponse.json({ error: 'İşlem başarısız' }, { status: 500 });
  }
}
