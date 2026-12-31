/*
 * Bellekte tutulan günlük sayaç. Sunucu örneği başınadır ve örnek yenilenince sıfırlanır:
 * kötüye kullanımı yavaşlatır ama kesin bir harcama sınırı DEĞİLDİR. Kesin sınır sağlayıcının panelindedir.
 */
export function createDailyLimit(perVisitor: number, total: number, now = () => Date.now()) {
  let day = '';
  let all = 0;
  const visitors = new Map<string, number>();
  return function take(visitor: string): boolean {
    const today = new Date(now()).toISOString().slice(0, 10);
    if (today !== day) {
      day = today;
      all = 0;
      visitors.clear();
    }
    const used = visitors.get(visitor) ?? 0;
    if (all >= total || used >= perVisitor) return false;
    all += 1;
    visitors.set(visitor, used + 1);
    return true;
  };
}
