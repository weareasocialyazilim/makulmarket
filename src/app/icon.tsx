import { ImageResponse } from 'next/og';

export const size = {
  width: 512,
  height: 512,
};

export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(145deg, #f7f6f2 0%, #8eb69b 100%)',
          color: '#2f3b33',
          borderRadius: 96,
          fontSize: 220,
          fontWeight: 900,
          letterSpacing: -12,
        }}
      >
        MM
      </div>
    ),
    { ...size }
  );
}
