import type { Product } from '@/lib/makul';
import { pictureOf } from '@/lib/makul/pictures';
import { CategoryIcons } from './icons';

/** Ürünün temsili fotoğrafı, yoksa reyonunun simgesi. Adı hemen yanında yazdığı için ekran okuyucuya okunmaz */
export function Picture({ product, size, first }: { product: Product; size: 'card' | 'mini' | 'full'; first?: boolean }) {
  const src = pictureOf(product);
  const Icon = CategoryIcons[product.category];
  return (
    <span className={`pic ${size}`} aria-hidden="true">
      {src ? <img src={src} alt="" width={400} height={400} loading={first ? 'eager' : 'lazy'} decoding="async" /> : <Icon />}
    </span>
  );
}
