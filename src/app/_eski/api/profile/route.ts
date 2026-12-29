import { NextRequest, NextResponse } from 'next/server';

// Mock kullanıcı profili - Gerçek uygulamada Supabase Auth ile entegre olacak
const USER_PROFILE = {
  id: 'user-123',
  name: 'Kemal Teksal',
  email: 'kemal@makulmarket.com',
  xp: 850,
  level: 'Usta Şef',
  preferences: {
    favoriteMarkets: ['Migros', 'Şok'],
    dietaryPreferences: ['vegetarian'],
    budgetRange: { min: 50, max: 200 },
    location: 'İstanbul, Kadıköy'
  },
  shoppingHistory: [
    { productId: 'sut-sutas-1l', date: Date.now() - 86400000, price: 29.90, market: 'Şok' },
    { productId: 'yumurta-mutlu-15', date: Date.now() - 172800000, price: 64.90, market: 'Şok' }
  ],
  recommendations: [
    { productId: 'peynir-ezine-600g', reason: 'Süt ürünleri tercih ediyorsunuz' },
    { productId: 'domates-1kg', reason: 'Sezonluk fırsat' }
  ]
};

export async function GET() {
  return NextResponse.json(USER_PROFILE);
}

export async function POST(request: NextRequest) {
  try {
    const { action, data } = await request.json();

    switch (action) {
      case 'updatePreferences':
        // Tercihleri güncelle
        USER_PROFILE.preferences = { ...USER_PROFILE.preferences, ...data };
        break;
      case 'addShoppingHistory':
        USER_PROFILE.shoppingHistory.push({
          ...data,
          date: Date.now()
        });
        break;
      case 'earnXP':
        USER_PROFILE.xp += data.amount || 0;
        USER_PROFILE.level = getLevelFromXP(USER_PROFILE.xp);
        break;
    }

    return NextResponse.json(USER_PROFILE);
  } catch (error) {
    console.error('Profil güncelleme hatası:', error);
    return NextResponse.json({ error: 'Güncelleme başarısız' }, { status: 500 });
  }
}

function getLevelFromXP(xp: number): string {
  if (xp >= 1000) return 'Master Şef';
  if (xp >= 500) return 'Usta Şef';
  if (xp >= 200) return 'Deneyimli Aşçı';
  return 'Yeni Başlayan';
}
