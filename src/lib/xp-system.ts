// XP System - Kullanıcı deneyimini ödüllendirme sistemi

export class XPSystem {
  static earnXP(amount: number) {
    // XP kazanma API çağrısı
    fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'earnXP', data: { amount } })
    }).catch(console.error);
  }

  static earnXPOnAction(action: string) {
    const xpRewards: Record<string, number> = {
      'addToCart': 10,
      'completePurchase': 50,
      'shareBasket': 25,
      'searchProduct': 5,
      'viewRecipe': 15
    };

    const xp = xpRewards[action] || 0;
    if (xp > 0) {
      this.earnXP(xp);
    }
  }
}

// Seviye hesaplama
export function getLevelFromXP(xp: number): { level: number; title: string; nextTarget: number; progress: number } {
  let level: number;
  let title: string;
  let nextTarget: number;

  if (xp >= 1000) {
    level = 4;
    title = 'Efsanevi Şef';
    nextTarget = xp;
  } else if (xp >= 500) {
    level = 3;
    title = 'Master Şef';
    nextTarget = 1000;
  } else if (xp >= 200) {
    level = 2;
    title = 'Usta Şef';
    nextTarget = 500;
  } else {
    level = 1;
    title = 'Çırak Şef';
    nextTarget = 200;
  }

  const progress = (xp / nextTarget) * 100;

  return { level, title, nextTarget, progress };
}

// Kullanım örnekleri:
// XPSystem.earnXPOnAction('addToCart');
// XPSystem.earnXP(100);
