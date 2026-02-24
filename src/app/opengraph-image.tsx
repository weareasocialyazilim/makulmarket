import { ImageResponse } from 'next/og';

export const alt = 'Makul Market - Fiyatları Kıyasla, Kâr Et';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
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
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 24,
              background: '#8eb69b',
              color: '#2f3b33',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 42,
              fontWeight: 900,
            }}
          >
            MM
          </div>
          <div style={{ fontSize: 44, fontWeight: 900 }}>Makul Market</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.05 }}>
            Fiyatları Kıyasla,
            <br />
            Kâr Et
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
