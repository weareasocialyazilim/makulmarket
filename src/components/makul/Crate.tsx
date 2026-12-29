/** Ana sayfadaki pazar kasaları */
const Tomato = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <>
    <circle cx={x} cy={y} r={r} fill="#dc3526" stroke="#a51d13" strokeWidth="2.5" />
    <path d={`M${x - r * 0.9} ${y + r * 0.4}a${r} ${r} 0 0 0 ${r * 1.8} 0a${r * 1.1} ${r * 0.9} 0 0 1-${r * 1.8} 0`} fill="#ab2015" />
    <circle cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.17} fill="#ff9d8c" />
    <path d={`M${x - 9} ${y - r + 5}l9 4 9-4-5 8 2 7-6-4-6 4 2-7z`} fill="#2f7a3a" />
  </>
);
const Lemon = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <>
    <path d={`M${x - r * 1.25} ${y}q${r * 0.35}-${r * 0.95} ${r * 1.25}-${r * 0.95}t${r * 1.25} ${r * 0.95}q-${r * 0.35} ${r * 0.95}-${r * 1.25} ${r * 0.95}t-${r * 1.25}-${r * 0.95}`} fill="#f6b61c" stroke="#c98709" strokeWidth="2.5" />
    <path d={`M${x - r * 0.9} ${y + r * 0.45}q${r * 0.9} ${r * 0.9} ${r * 1.8} 0q-${r * 0.9} ${r * 0.35}-${r * 1.8} 0`} fill="#cf8b06" />
    <circle cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.16} fill="#ffe9a3" />
  </>
);
const Eggplant = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${((x * 7) % 30) - 15})`}>
    <path d="M-14-52C-30-20-40 10-34 38C-28 66 28 66 34 38C40 10 28-20 14-52z" fill="#5a2470" />
    <path d="M14-52C28-20 40 10 34 38C30 56 8 60-6 56C24 40 18-10 4-52z" fill="#41174f" />
    <path d="M-22-4q-8 22-4 38" stroke="#a672bb" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M-20-44q20-22 40 0l-8 10-7-7-6 11-6-11-7 7zM-4-56l2-16 8 1-2 16z" fill="#3b8344" />
  </g>
);

const TALL = [[72, 76], [136, 66], [200, 74], [258, 80], [42, 108], [104, 104], [166, 102], [228, 106], [278, 110]];
const ROUND = [[92, 48], [160, 38], [228, 48], [58, 82], [126, 76], [194, 76], [262, 82], [36, 116], [92, 112], [160, 110], [228, 112], [284, 116]];

export function Crate({ kind }: { kind: 'eggplant' | 'mixed' | 'lemon' }) {
  return (
    <svg viewBox="0 0 320 206" aria-hidden="true">
      {(kind === 'eggplant' ? TALL : ROUND).map(([x, y]) =>
        kind === 'eggplant' ? (
          <Eggplant key={`${x}-${y}`} x={x} y={y} />
        ) : kind === 'mixed' && (x + y) % 4 < 2 ? (
          <Tomato key={`${x}-${y}`} x={x} y={y} r={36} />
        ) : (
          <Lemon key={`${x}-${y}`} x={x} y={y} r={36} />
        ),
      )}
      <path d="M4 122h312l-8 80H12z" fill="#8a5a33" />
      <path d="M4 122h312l-2.5 24H6.5zM8 154h304l-2 22H10z" fill="#d79d62" />
      <path d="M4 122h312v5H4zM8 154h304v4H8z" fill="#efc089" />
      <path d="M26 122h20l3 80H33zM274 122h20l-7 80h-16z" fill="#b97e47" />
    </svg>
  );
}
