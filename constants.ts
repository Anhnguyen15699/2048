
export const GRID_SIZE = 4;
export const INITIAL_TILES = 2;

export const TILE_COLORS: Record<number, string> = {
  2: 'bg-[#eee4da] text-[#776e65]',
  4: 'bg-[#ede0c8] text-[#776e65]',
  8: 'bg-[#f2b179] text-white',
  16: 'bg-[#f59563] text-white',
  32: 'bg-[#f67c5f] text-white',
  64: 'bg-[#f65e3b] text-white',
  128: 'bg-[#edcf72] text-white text-2xl md:text-3xl',
  256: 'bg-[#edcc61] text-white text-2xl md:text-3xl',
  512: 'bg-[#edc850] text-white text-2xl md:text-3xl',
  1024: 'bg-[#edc53f] text-white text-xl md:text-2xl',
  2048: 'bg-[#edc22e] text-white text-xl md:text-2xl',
};

export const TILE_FONT_SIZES: Record<number, string> = {
  2: 'text-4xl md:text-5xl',
  4: 'text-4xl md:text-5xl',
  8: 'text-4xl md:text-5xl',
  16: 'text-4xl md:text-5xl',
  32: 'text-4xl md:text-5xl',
  64: 'text-4xl md:text-5xl',
  128: 'text-3xl md:text-4xl',
  256: 'text-3xl md:text-4xl',
  512: 'text-3xl md:text-4xl',
  1024: 'text-2xl md:text-3xl',
  2048: 'text-2xl md:text-3xl',
};
