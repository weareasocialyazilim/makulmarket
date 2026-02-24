// src/app/api/run-automation/route.ts
import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// Cron güvenlik anahtarı
const CRON_SECRET = process.env.CRON_SECRET;

export async function GET(request: Request) {
  // URL'den secret kontrolü
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get('secret');

  // Development ortamında her zaman çalışsın
  if (process.env.NODE_ENV === 'development') {
    return runAutomation();
  }

  // Production'da secret kontrolü yap
  if (secret !== CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return runAutomation();
}

async function runAutomation() {
  try {
    console.log('🔄 Otomasyon başlatılıyor...');

    // Scheduler'ı çalıştır
    await execAsync('node cron/scheduler.mjs', {
      timeout: 600000 // 10 dakika timeout
    });

    return NextResponse.json({
      success: true,
      message: 'Otomasyon başarıyla tamamlandı',
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('❌ Otomasyon hatası:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Otomasyon hatası',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
