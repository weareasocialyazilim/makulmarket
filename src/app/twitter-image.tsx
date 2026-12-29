import { ImageResponse } from 'next/og';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const alt = 'Makul Market: Yemeğini planla, sepetini makul fiyata getir';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

let cachedLogoDataUri = '';
function getLogoDataUri() {
  if (cachedLogoDataUri) return cachedLogoDataUri;
  try {
    const logoPath = join(process.cwd(), 'public', 'brand-logo.png');
    const file = readFileSync(logoPath);
    cachedLogoDataUri = `data:image/png;base64,${file.toString('base64')}`;
    return cachedLogoDataUri;
  } catch {
    return 'https://www.makulmarket.com/brand-logo.png';
  }
}

export default function OpenGraphImage() {
  const logoSrc = getLogoDataUri();
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          background: '#3d184b',
          color: '#ffffff',
          fontFamily: 'Arial, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <img src={logoSrc} alt="Makul Market logo" width={88} height={88} />
          <div style={{ fontSize: 44, fontWeight: 900 }}>Makul Market</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 64, fontWeight: 900, lineHeight: 1.05 }}>
            <span>Yemeğini planla,</span>
            <span>makul fiyata al</span>
          </div>
          <div style={{ fontSize: 34, opacity: 0.92 }}>
            Teslimat ve minimum sepet dahil market karşılaştırması.
          </div>
        </div>

        <div style={{ fontSize: 26, fontWeight: 700, opacity: 0.85 }}>
          www.makulmarket.com
        </div>
      </div>
    ),
    { ...size }
  );
}
