import { memo } from 'react';
import type { Opening } from '../domain/types';
import { hostWall } from '../domain/openings';
import type { Wall } from '../domain/walls';
import { OpeningSymbol } from './OpeningSymbol';

interface Props {
  openings: Opening[];
  walls: Wall[];
  px: number;
  selectedId: string | null;
  hiddenId?: string;
  onOpeningDown?: (e: React.PointerEvent, o: Opening) => void;
}

export const OpeningsLayer = memo(function OpeningsLayer({ openings, walls, px, selectedId, hiddenId, onOpeningDown }: Props) {
  return (
    <g className="openings">
      {openings.map((o) => {
        if (o.id === hiddenId) return null;
        const t = hostWall(walls, o)?.thickness ?? 200;
        const hit = Math.max(t, 24 * px);
        const [x, y, w, h] =
          o.axis === 'h'
            ? [o.offset - o.width / 2, o.line - hit / 2, o.width, hit]
            : [o.line - hit / 2, o.offset - o.width / 2, hit, o.width];
        return (
          <g key={o.id} className="opening" onPointerDown={onOpeningDown && ((e) => onOpeningDown(e, o))}>
            <OpeningSymbol opening={o} thickness={t} px={px} selected={o.id === selectedId} />
            <rect x={x} y={y} width={w} height={h} fill="transparent" />
          </g>
        );
      })}
    </g>
  );
});
