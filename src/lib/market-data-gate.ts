import { NextResponse } from 'next/server';

/**
 * marketfiyati.org.tr verisi TÜBİTAK BİLGEM'in yazılı izni olmadan kullanılamaz.
 * İzin gelene kadar MARKET_DATA_ENABLED tanımlanmaz ve hiçbir uç bu kaynağa istek atmaz.
 */
export const marketDataEnabled = () => process.env.MARKET_DATA_ENABLED === 'true';

export const marketDataDisabledResponse = () =>
  NextResponse.json({ success: true, skipped: true, reason: 'MARKET_DATA_ENABLED kapalı' }, { status: 200 });
