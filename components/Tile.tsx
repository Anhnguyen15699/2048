
import React from 'react';
import { TileData } from '../types';
import { TILE_COLORS, TILE_FONT_SIZES } from '../constants';

interface TileProps {
  tile: TileData | null;
  r: number;
  c: number;
}

const Tile: React.FC<TileProps> = ({ tile, r, c }) => {
  if (!tile) {
    return (
      <div className="w-full h-full bg-[#cdc1b4] rounded-md transition-all duration-150"></div>
    );
  }

  const colorClass = TILE_COLORS[tile.value] || 'bg-[#3c3a32] text-white text-xl';
  const fontClass = TILE_FONT_SIZES[tile.value] || 'text-xl md:text-2xl';

  return (
    <div 
      className={`w-full h-full flex items-center justify-center rounded-md font-bold shadow-sm transition-all duration-100 tile-pop ${colorClass} ${fontClass}`}
    >
      {tile.value}
    </div>
  );
};

export default Tile;
