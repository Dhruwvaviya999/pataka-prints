import type { Colourway } from '../types';

// Named colourways. Order inside `colors`: background, accent 1, accent 2, accent 3, ink.
export const PALETTES = {
  primary: { id: 'primary', name: 'Primary', colors: ['#F1E9DA', '#E63322', '#1F4E9C', '#F2B705', '#161616'] },
  night: { id: 'night', name: 'Night', colors: ['#15171C', '#ECE6D6', '#FF5B3A', '#3D7BFF', '#F3EFE4'] },
  sage: { id: 'sage', name: 'Sage', colors: ['#E4E8DC', '#3F6B4F', '#D98C5F', '#EFD29A', '#1C2A22'] },
  riso: { id: 'riso', name: 'Riso', colors: ['#F7F3EA', '#FF48B0', '#0078BF', '#FFE800', '#1D1D1D'] },
  mono: { id: 'mono', name: 'Mono', colors: ['#F4F2EC', '#141414', '#8A8780', '#CFCBC0', '#141414'] },
  candy: { id: 'candy', name: 'Candy', colors: ['#FFE3EC', '#2EB7CB', '#FF9A00', '#7E4FFF', '#1B1B1B'] },
  mint: { id: 'mint', name: 'Mint', colors: ['#D6F3E9', '#FF5E7E', '#2A2A72', '#FFC93C', '#161616'] },
  acid: { id: 'acid', name: 'Acid', colors: ['#D8FF3D', '#141414', '#1F2BFF', '#FF3EA5', '#141414'] },
  klein: { id: 'klein', name: 'Klein', colors: ['#1F2BFF', '#F3F1EA', '#D8FF3D', '#FF3EA5', '#F3F1EA'] },
  terracotta: { id: 'terracotta', name: 'Terracotta', colors: ['#EFE2CF', '#C4512D', '#2F4A3A', '#E9B44C', '#2A1E17'] },
  dusk: { id: 'dusk', name: 'Dusk', colors: ['#2B2140', '#FF8A5B', '#FFD27A', '#7FD1C7', '#F7EEDD'] },
} satisfies Record<string, Colourway>;
