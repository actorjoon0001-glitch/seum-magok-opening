import { memo } from 'react';
import type { Furniture } from '../domain/types';
import { footprint } from '../domain/furniture';
import { FurnitureSymbol } from './FurnitureSymbol';

interface Props {
  items: Furniture[];
  px: number;
  selectedId: string | null;
  hiddenId?: string;
  onItemDown?: (e: React.PointerEvent, f: Furniture) => void;
}

export const FurnitureLayer = memo(function FurnitureLayer({ items, px, selectedId, hiddenId, onItemDown }: Props) {
  return (
    <g className="furniture">
      {items.map((f) => {
        if (f.id === hiddenId) return null;
        const r = footprint(f);
        return (
          <g key={f.id} className="furniture-item" onPointerDown={onItemDown && ((e) => onItemDown(e, f))}>
            <FurnitureSymbol item={f} px={px} selected={f.id === selectedId} />
            <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="transparent" />
          </g>
        );
      })}
    </g>
  );
});
