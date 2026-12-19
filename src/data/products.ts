import type { Category, Product, SizeId, SizeVariant } from '../types';
import { PALETTES as P } from './palettes';

export const CATEGORY_LABELS: Record<Category, string> = {
  bauhaus: 'Bauhaus',
  swiss: 'Swiss',
  memphis: 'Memphis',
  'op-art': 'Op Art',
};

export const SIZE_DIMENSIONS: Record<SizeId, string> = {
  A4: '21 × 29.7 cm',
  A3: '29.7 × 42 cm',
  A2: '42 × 59.4 cm',
};

/** Compact helper: [price, mrp] for A4, A3 and A2. Prices are explicit so every rupee is visible here. */
function sizes(
  a4: [number, number],
  a3: [number, number],
  a2: [number, number],
  soldOut: SizeId[] = [],
): SizeVariant[] {
  return (
    [
      ['A4', a4],
      ['A3', a3],
      ['A2', a2],
    ] as const
  ).map(([id, [price, mrp]]) => ({ id, price, mrp, inStock: !soldOut.includes(id) }));
}

export const PRODUCTS: Product[] = [
  {
    id: 'weimar-tiles',
    name: 'Weimar Tiles',
    brand: 'Half Moon Press',
    category: 'bauhaus',
    description: 'Twelve tiles, five shapes, zero rules. A grid that rearranges itself every time you look.',
    seed: 11,
    colourways: [P.primary, P.night, P.sage],
    sizes: sizes([599, 999], [899, 1499], [1299, 2199]),
  },
  {
    id: 'zero-eight',
    name: 'Zero Eight',
    brand: 'Grid Club',
    category: 'swiss',
    description: 'One enormous numeral on a strict grid. For people who alphabetise their spice rack.',
    seed: 8,
    colourways: [P.riso, P.klein, P.mono],
    sizes: sizes([699, 1199], [1049, 1799], [1499, 2599]),
  },
  {
    id: 'saturday-squiggle',
    name: 'Saturday Squiggle',
    brand: 'Squiggle Supply',
    category: 'memphis',
    description: 'Confetti, zigzags and one very confident circle. Looks like a party sounds.',
    seed: 23,
    colourways: [P.candy, P.mint, P.acid],
    sizes: sizes([499, 999], [749, 1499], [1099, 2199]),
  },
  {
    id: 'ripple-effect',
    name: 'Ripple Effect',
    brand: 'Moiré Room',
    category: 'op-art',
    description: 'Stripes that swell and sink as you walk past. Hang it in a hallway and watch.',
    seed: 30,
    colourways: [P.mono, P.klein, P.dusk],
    sizes: sizes([849, 1299], [1249, 1899], [1849, 2799]),
  },
  {
    id: 'quarter-moons',
    name: 'Quarter Moons',
    brand: 'Half Moon Press',
    category: 'bauhaus',
    description: 'Quarter circles turning around a grid, like a clock that ran out of patience.',
    seed: 42,
    colourways: [P.terracotta, P.primary],
    sizes: sizes([549, 899], [849, 1399], [1249, 1999]),
  },
  {
    id: 'basel-noon',
    name: 'Basel Noon',
    brand: 'Grid Club',
    category: 'swiss',
    description: 'A red sun crossing a grid at exactly midday. Calm, precise, slightly smug.',
    seed: 12,
    colourways: [P.primary, P.mono, P.night],
    sizes: sizes([799, 999], [1199, 1499], [1749, 2199]),
  },
  {
    id: 'confetti-theory',
    name: 'Confetti Theory',
    brand: 'Squiggle Supply',
    category: 'memphis',
    description: 'A careful study of what happens after the party. Mostly triangles.',
    seed: 57,
    colourways: [P.mint, P.riso],
    sizes: sizes([529, 879], [799, 1329], [1149, 1919]),
  },
  {
    id: 'hypno-disc',
    name: 'Hypno Disc',
    brand: 'Moiré Room',
    category: 'op-art',
    description: 'Concentric rings with a split personality. Do not stare for more than a minute.',
    seed: 64,
    colourways: [P.mono, P.acid, P.night],
    sizes: sizes([599, 1199], [899, 1799], [1299, 2599], ['A2']),
  },
  {
    id: 'dessau-grid',
    name: 'Dessau Grid No. 3',
    brand: 'Kiln & Grid',
    category: 'bauhaus',
    description: 'The third grid in a series nobody asked for, and the best one.',
    seed: 73,
    colourways: [P.night, P.riso, P.primary],
    sizes: sizes([749, 999], [1099, 1499], [1599, 2199]),
  },
  {
    id: 'big-number-three',
    name: 'Big Number Three',
    brand: 'Ordnung Press',
    category: 'swiss',
    description: 'Three. In a very large size. With rules. Good above a desk.',
    seed: 3,
    colourways: [P.acid, P.terracotta],
    sizes: sizes([649, 1299], [949, 1899], [1399, 2799]),
  },
  {
    id: 'arcade-carpet',
    name: 'Arcade Carpet',
    brand: 'Momo Press',
    category: 'memphis',
    description: 'Inspired by the carpet of an arcade that closed in 1994. You can almost hear it.',
    seed: 88,
    colourways: [P.dusk, P.candy, P.klein],
    sizes: sizes([899, 1199], [1349, 1799], [1949, 2599]),
  },
  {
    id: 'bulge',
    name: 'Bulge',
    brand: 'Ozone Editions',
    category: 'op-art',
    description: 'A chessboard that ate too much. Flat paper, very much not flat.',
    seed: 95,
    colourways: [P.mono, P.riso],
    sizes: sizes([999, 1499], [1499, 2199], [2199, 3199]),
  },
  {
    id: 'primary-school',
    name: 'Primary School',
    brand: 'Kiln & Grid',
    category: 'bauhaus',
    description: 'Red, yellow, blue, square, circle, triangle. Everything you need to know.',
    seed: 104,
    colourways: [P.primary, P.acid],
    sizes: sizes([449, 899], [699, 1399], [999, 1999]),
  },
  {
    id: 'kerning-season',
    name: 'Kerning Season',
    brand: 'Ordnung Press',
    category: 'swiss',
    description: 'Letters stacked tight, then a little tighter. A love letter to spacing.',
    seed: 15,
    colourways: [P.sage, P.riso, P.night],
    sizes: sizes([579, 829], [879, 1249], [1279, 1829]),
  },
  {
    id: 'party-mode',
    name: 'Party Mode',
    brand: 'Momo Press',
    category: 'memphis',
    description: 'Our loudest print. It sold out in a weekend; a reprint is on the way.',
    seed: 120,
    colourways: [P.acid, P.candy],
    sizes: sizes([599, 1099], [899, 1649], [1299, 2399], ['A4', 'A3', 'A2']),
  },
  {
    id: 'tunnel-vision',
    name: 'Tunnel Vision',
    brand: 'Ozone Editions',
    category: 'op-art',
    description: 'A gallery-sized tunnel of rings, split down the middle. Our biggest statement piece.',
    seed: 133,
    colourways: [P.night, P.mono, P.klein],
    sizes: sizes([1199, 1999], [1799, 2999], [2499, 4199]),
  },
];

const BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));

export function findProduct(id: string): Product | undefined {
  return BY_ID.get(id);
}

/** The cheapest in-stock size (or the first size when sold out): what a card shows as "from". */
export function baseSize(product: Product): SizeVariant {
  return product.sizes.find((s) => s.inStock) ?? product.sizes[0];
}

export function isSoldOut(product: Product): boolean {
  return product.sizes.every((s) => !s.inStock);
}

export function discountPercent(price: number, mrp: number): number {
  if (mrp <= 0 || price >= mrp) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}
