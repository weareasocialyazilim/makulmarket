import { ImageResponse } from 'next/og';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const alt = 'Makul Market - Fiyatları Kıyasla, Kâr Et';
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
          background: 'linear-gradient(135deg, #f7f6f2 0%, #edf6ef 45%, #8eb69b 100%)',
          color: '#2f3b33',
          fontFamily: 'Arial, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <img src={logoSrc} alt="Makul Market logo" width={88} height={88} />
          <div style={{ fontSize: 44, fontWeight: 900 }}>Makul Market</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 64, fontWeight: 900, lineHeight: 1.05 }}>
            <span>Fiyatları Kıyasla,</span>
            <span>Kâr Et</span>
          </div>
          <div style={{ fontSize: 34, opacity: 0.92 }}>
            En uygun market sepeti ve yapay zeka destekli tarifler tek platformda.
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
