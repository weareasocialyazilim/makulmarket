'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BackIcon } from './icons';

const NAMES: Record<string, string> = {
  '/': 'Ana sayfa', '/yemek': 'Yemek', '/plan': 'Plan', '/alisveris': 'Alışveriş', '/liste-ekle': 'Listeni ekle', '/sepet': 'Sepet', '/karsilastir': 'Marketler', '/liste': 'Liste', '/profil': 'Hesabım',
};

/** Bu ziyarette gezilen sayfalar. Sonuncusu açık olandır */
const trail: string[] = [];

/** Aynı sayfa için birden çok kez çağrılabilir */
export function visit(path: string) {
  if (trail.at(-1) === path) return;
  if (trail.at(-2) === path) trail.pop();
  else trail.push(path);
}

/** Geldiğin sayfaya, kaldığın yere döner. Sayfa doğrudan açıldıysa `href` adresine gider */
export function BackLink({ href, name }: { href: string; name: string }) {
  const path = usePathname();
  const router = useRouter();
  const [from, setFrom] = useState<string | null>(null);
  useEffect(() => {
    visit(path);
    setFrom(trail.at(-2) ?? null);
  }, [path]);
  return (
    <Link
      className="back"
      href={from ?? href}
      // Geçmiş yoksa üst sayfa bunun yerine geçer; yoksa oradaki geri yine buraya dönerdi
      replace={!from}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        if (!from) {
          trail.pop();
          return;
        }
        e.preventDefault();
        router.back();
      }}
    >
      <BackIcon size={22} />{from ? (NAMES[from] ?? 'Geri') : name}
    </Link>
  );
}
