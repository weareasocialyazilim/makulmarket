import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};

export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#8eb69b',
          color: '#2f3b33',
          borderRadius: 40,
          fontSize: 76,
          fontWeight: 900,
          letterSpacing: -4,
        }}
      >
        MM
      </div>
    ),
    { ...size }
  );
}
