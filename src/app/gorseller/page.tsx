import type { Metadata } from 'next';
import { Page as Frame } from '@/components/makul/Page';
import credits from '@/lib/makul/picture-credits.json';

export const metadata: Metadata = {
  title: 'Ürün fotoğraflarının kaynakları',
  description: 'Sitedeki temsili ürün fotoğraflarını çekenler, kaynakları ve lisansları.',
  alternates: { canonical: '/gorseller' },
};

type Credit = { id: string; name: string; title: string; by: string; page: string; license: string; licenseUrl: string };

export default function Page() {
  return (
    <Frame>
      <div className="prose">
        <h1>Fotoğraf kaynakları</h1>
        <p>Ürün fotoğrafları temsilidir: ürünün türünü gösterir, markasını, paketini ya da boyunu göstermez. Satın alacağın ürünü marketin sayfasında kontrol et.</p>
        <p>Fotoğrafların hepsi serbest lisanslıdır. Kare kestik ve küçülttük. Paylaşım şartı olan (BY-SA) fotoğrafların bu hâlleri de aynı lisansla kullanılabilir.</p>
        <ul className="sources">
          {(credits as Credit[]).map((c) => (
            <li key={c.id}>
              <img src={`/gorsel/${c.id}.webp`} alt="" width={56} height={56} loading="lazy" />
              <div>
                <b>{c.name}</b>
                <a href={c.page} target="_blank" rel="noopener noreferrer">{c.title}</a>
                <span className="by">{c.by || 'Çekenin adı belirtilmemiş'} <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer">{c.license}</a></span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}
