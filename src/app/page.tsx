import { CONTACT_EMAIL } from '@/lib/contact';
import type { Metadata, Viewport } from 'next';
import { HomeView } from '@/components/makul/HomeView';
import { JsonLd } from '@/components/JsonLd';
import { themeColor } from '@/lib/sections';
import { SITE } from '@/lib/seo';

export const viewport: Viewport = { themeColor: themeColor('lacivert') };

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function Page() {
  return (
    <>
      <JsonLd
        data={[
          { '@type': 'WebSite', name: 'Makul Market', url: SITE, inLanguage: 'tr' },
          { '@type': 'Organization', name: 'Makul Market', url: SITE, logo: `${SITE}/icon.png`, email: CONTACT_EMAIL },
        ]}
      />
      <HomeView />
    </>
  );
}
