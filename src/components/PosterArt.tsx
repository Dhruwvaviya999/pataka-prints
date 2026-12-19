import { memo, useId, type ReactNode } from 'react';
import type { Category, Colourway } from '../types';

// Every product image is generated here as SVG: same seed → same poster, new colourway → same
// composition in new colours. No image can ever fail to load, and variants change the picture.

const W = 300;
const H = 424; // A-series ratio (1 : √2)

/** Small deterministic random number generator (mulberry32). */
function rng(seed: number) {
  let a = seed * 9301 + 49297;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T,>(r: () => number, list: readonly T[]) => list[Math.floor(r() * list.length)];

const DISPLAY = { fontFamily: 'var(--font-display)', fontWeight: 800 } as const;
const MONO = { fontFamily: 'var(--font-mono)' } as const;

type Colors = Colourway['colors'];

function bauhaus(seed: number, c: Colors, title: string): ReactNode {
  const r = rng(seed);
  const [bg, a1, a2, a3, ink] = c;
  const palette = [a1, a2, a3, ink];
  const m = 20;
  const s = (W - m * 2) / 3;
  const cells: ReactNode[] = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const x = m + col * s;
      const y = m + row * s;
      const cx = x + s / 2;
      const cy = y + s / 2;
      const cellBg = r() < 0.45 ? pick(r, palette) : bg;
      const fg = pick(r, [bg, ...palette].filter((k) => k !== cellBg));
      const kind = Math.floor(r() * 6);
      const rot = Math.floor(r() * 4) * 90;
      cells.push(
        <g key={`${row}-${col}`} transform={`rotate(${rot} ${cx} ${cy})`}>
          <rect x={x} y={y} width={s} height={s} fill={cellBg} />
          {kind === 0 && <circle cx={cx} cy={cy} r={s / 2} fill={fg} />}
          {kind === 1 && <path d={`M${x} ${y + s}A${s / 2} ${s / 2} 0 0 1 ${x + s} ${y + s}Z`} fill={fg} />}
          {kind === 2 && <path d={`M${x} ${y + s}L${x} ${y}A${s} ${s} 0 0 1 ${x + s} ${y + s}Z`} fill={fg} />}
          {kind === 3 && <path d={`M${x} ${y + s}L${x + s} ${y + s}L${x} ${y}Z`} fill={fg} />}
          {kind === 4 && (
            <>
              <circle cx={cx} cy={cy} r={s / 2} fill={fg} />
              <circle cx={cx} cy={cy} r={s / 4.5} fill={cellBg} />
            </>
          )}
          {kind === 5 && <rect x={x} y={y + s / 2} width={s} height={s / 2} fill={fg} />}
        </g>,
      );
    }
  }
  return (
    <>
      <rect width={W} height={H} fill={bg} />
      {cells}
      <text x={m} y={H - 26} fill={ink} fontSize={17} style={DISPLAY}>
        {title.toUpperCase()}
      </text>
      <text x={W - m} y={H - 26} fill={ink} fontSize={9} textAnchor="end" style={MONO}>
        NO. {String(seed).padStart(3, '0')}
      </text>
    </>
  );
}

function swiss(seed: number, c: Colors, title: string): ReactNode {
  const r = rng(seed);
  const [bg, a1, a2, , ink] = c;
  const lines = Array.from({ length: 9 }, (_, i) => (
    <line key={i} x1={30 * (i + 1)} y1={0} x2={30 * (i + 1)} y2={H} stroke={ink} strokeOpacity={0.14} />
  ));
  const circle = { cx: 70 + r() * 160, cy: 70 + r() * 120, r: 62 + r() * 40 };
  const barY = 220 + r() * 60;
  const words = title.toUpperCase().split(' ');
  return (
    <>
      <rect width={W} height={H} fill={bg} />
      {lines}
      <circle {...circle} fill={a1} />
      <rect x={0} y={barY} width={W} height={12} fill={a2} />
      {seed < 10 ? (
        <text x={-6} y={H - 34} fill={ink} fontSize={330} letterSpacing={-12} style={{ ...DISPLAY, fontStretch: '75%' }}>
          {seed % 10}
        </text>
      ) : (
        words.map((w, i) => (
          <text
            key={w + i}
            x={16}
            y={H - 60 - (words.length - 1 - i) * 74}
            fill={ink}
            fontSize={78}
            textLength={W - 32}
            lengthAdjust="spacingAndGlyphs"
            style={{ ...DISPLAY, fontStretch: '75%' }}
          >
            {w}
          </text>
        ))
      )}
      <text x={16} y={H - 20} fill={ink} fontSize={8} letterSpacing={2} style={MONO}>
        PATAKA EDITIONS · SERIES {String(seed).padStart(2, '0')}
      </text>
      <text x={W - 14} y={18} fill={ink} fontSize={9} letterSpacing={3} transform={`rotate(90 ${W - 14} 18)`} style={MONO}>
        {title.toUpperCase()}
      </text>
    </>
  );
}

function memphis(seed: number, c: Colors): ReactNode {
  const r = rng(seed);
  const [bg, a1, a2, a3, ink] = c;
  const items: ReactNode[] = [];
  for (let i = 0; i < 22; i++) {
    const x = 20 + r() * (W - 40);
    const y = 20 + r() * (H - 40);
    const rot = Math.floor(r() * 12) * 30;
    const color = pick(r, [a1, a2, a3, ink]);
    const kind = Math.floor(r() * 6);
    const t = `translate(${x} ${y}) rotate(${rot})`;
    if (kind === 0) {
      const pts = Array.from({ length: 7 }, (_, k) => `${k * 9 - 27},${k % 2 ? -7 : 7}`).join(' ');
      items.push(<polyline key={i} points={pts} transform={t} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />);
    } else if (kind === 1) {
      items.push(
        <g key={i} transform={t} fill={ink}>
          {[0, 1, 2].flatMap((a) => [0, 1, 2].map((b) => <circle key={`${a}${b}`} cx={a * 9 - 9} cy={b * 9 - 9} r={2.4} />))}
        </g>,
      );
    } else if (kind === 2) {
      items.push(<path key={i} d="M0 -14L13 9H-13Z" transform={t} fill="none" stroke={color} strokeWidth={4} strokeLinejoin="round" />);
    } else if (kind === 3) {
      items.push(<circle key={i} cx={x} cy={y} r={7 + r() * 9} fill={color} />);
    } else if (kind === 4) {
      items.push(<path key={i} d="M-26 0Q-19.5 -12 -13 0T0 0T13 0T26 0" transform={t} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" />);
    } else {
      items.push(<rect key={i} x={-11} y={-4} width={22} height={8} transform={t} fill={color} />);
    }
  }
  const fx = 150 + (r() - 0.5) * 90;
  const fy = 212 + (r() - 0.5) * 120;
  return (
    <>
      <rect width={W} height={H} fill={bg} />
      <circle cx={fx} cy={fy} r={88 + r() * 24} fill={a1} />
      <path d={`M${fx - 70} ${fy + 120}A70 70 0 0 1 ${fx + 70} ${fy + 120}Z`} fill={a2} />
      <rect x={fx - 120} y={fy - 140} width={70} height={70} fill="none" stroke={ink} strokeWidth={5} transform={`rotate(12 ${fx - 85} ${fy - 105})`} />
      {items}
    </>
  );
}

function opArt(seed: number, c: Colors, uid: string): ReactNode {
  const r = rng(seed);
  const [bg, a1, a2, , ink] = c;
  const variant = seed % 3;

  if (variant === 0) {
    // Ripple: bands whose edges follow sine waves, strongest in the middle.
    const n = 26;
    const edge = (i: number, x: number) =>
      (i * H) / n + 16 * Math.sin((Math.PI * i) / n) * Math.sin(x / 34 + i * 0.35 + seed);
    const bands: ReactNode[] = [];
    for (let i = 0; i < n; i += 2) {
      const xs = Array.from({ length: 31 }, (_, k) => k * 10);
      const top = xs.map((x) => `${x},${edge(i, x).toFixed(1)}`);
      const bottom = xs.reverse().map((x) => `${x},${edge(i + 1, x).toFixed(1)}`);
      bands.push(<polygon key={i} points={[...top, ...bottom].join(' ')} fill={i % 10 === 4 ? a1 : ink} />);
    }
    return (
      <>
        <rect width={W} height={H} fill={bg} />
        {bands}
      </>
    );
  }

  if (variant === 1) {
    // Rings, with the left half inverted and shifted: the classic op-art split.
    const cx = 150 + (r() - 0.5) * 60;
    const cy = 212 + (r() - 0.5) * 90;
    const step = 10 + r() * 5;
    const rings = (dx: number, invert: boolean) => {
      const out: ReactNode[] = [];
      let k = 0;
      for (let rad = 330; rad > 2; rad -= step, k++) {
        out.push(<circle key={rad} cx={cx + dx} cy={cy} r={rad} fill={(k % 2 === 0) !== invert ? ink : bg} />);
      }
      return out;
    };
    return (
      <>
        <defs>
          <clipPath id={`${uid}-half`}>
            <rect width={cx} height={H} />
          </clipPath>
        </defs>
        <rect width={W} height={H} fill={bg} />
        {rings(0, false)}
        <g clipPath={`url(#${uid}-half)`}>{rings(step / 2, true)}</g>
        <circle cx={cx} cy={cy} r={step * 1.6} fill={a1} />
      </>
    );
  }

  // Bulge: a chessboard whose middle swells towards you.
  const cols = 10;
  const rows = 14;
  const warp = (t: number) => t - (0.55 * Math.sin(2 * Math.PI * t)) / (2 * Math.PI);
  const xs = Array.from({ length: cols + 1 }, (_, i) => W * warp(i / cols));
  const ys = Array.from({ length: rows + 1 }, (_, j) => H * warp(j / rows));
  const cells: ReactNode[] = [];
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      if ((i + j) % 2 === 0) continue;
      const centre = Math.abs(i - cols / 2 + 0.5) < 1 && Math.abs(j - rows / 2 + 0.5) < 1;
      cells.push(<rect key={`${i}-${j}`} x={xs[i]} y={ys[j]} width={xs[i + 1] - xs[i] + 0.4} height={ys[j + 1] - ys[j] + 0.4} fill={centre ? a2 : ink} />);
    }
  }
  return (
    <>
      <rect width={W} height={H} fill={bg} />
      {cells}
    </>
  );
}

function artFor(category: Category, seed: number, c: Colors, title: string, uid: string) {
  switch (category) {
    case 'bauhaus':
      return bauhaus(seed, c, title);
    case 'swiss':
      return swiss(seed, c, title);
    case 'memphis':
      return memphis(seed, c);
    case 'op-art':
      return opArt(seed, c, uid);
  }
}

interface PosterArtProps {
  category: Category;
  seed: number;
  colourway: Colourway;
  title: string;
  /** "print" shows the poster; "room" shows it framed on a wall, for scale. */
  view?: 'print' | 'room';
  /** Accessible description. Omit when nearby text already names the product. */
  label?: string;
  className?: string;
}

export const PosterArt = memo(function PosterArt({ category, seed, colourway, title, view = 'print', label, className }: PosterArtProps) {
  const uid = useId().replace(/:/g, '');
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  const art = artFor(category, seed, colourway.colors, title, uid);

  if (view === 'print') {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className={className} {...a11y} preserveAspectRatio="xMidYMid slice">
        {art}
      </svg>
    );
  }

  // Room mock-up: wall, floor, frame with mat, and a little side table for scale.
  const pw = 132;
  const ph = pw * (H / W);
  const px = (W - pw) / 2 - 18;
  const py = 74;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} {...a11y} preserveAspectRatio="xMidYMid slice">
      <rect width={W} height={H} fill="#E6E1D5" />
      <rect y={H - 78} width={W} height={78} fill="#CBB89B" />
      <rect y={H - 82} width={W} height={6} fill="#F4F1EA" />
      <rect x={px - 9} y={py - 7} width={pw + 26} height={ph + 26} fill="#000" opacity={0.12} />
      <rect x={px - 14} y={py - 14} width={pw + 28} height={ph + 28} fill="#141414" />
      <rect x={px - 8} y={py - 8} width={pw + 16} height={ph + 16} fill="#FBFAF6" />
      <svg x={px} y={py} width={pw} height={ph} viewBox={`0 0 ${W} ${H}`}>
        {artFor(category, seed, colourway.colors, title, `${uid}r`)}
      </svg>
      <rect x={214} y={H - 132} width={64} height={8} fill="#8C6B4A" />
      <rect x={220} y={H - 124} width={5} height={46} fill="#8C6B4A" />
      <rect x={267} y={H - 124} width={5} height={46} fill="#8C6B4A" />
      <path d={`M236 ${H - 132}h20l-3 -26h-14z`} fill={colourway.colors[1]} />
      <path d={`M246 ${H - 158}c-14 -18 -6 -34 0 -42c6 8 14 24 0 42z`} fill="#3F6B4F" />
    </svg>
  );
});
