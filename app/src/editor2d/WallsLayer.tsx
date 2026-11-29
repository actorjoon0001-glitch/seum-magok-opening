import { memo } from 'react';
import { wallRect, type Wall } from '../domain/walls';

interface Props {
  walls: Wall[];
  px: number;
  selectedId: string | null;
  onWallDown?: (e: React.PointerEvent, wall: Wall) => void;
}

export const WallsLayer = memo(function WallsLayer({ walls, px, selectedId, onWallDown }: Props) {
  // 외벽을 먼저, 내벽을 위에 (모서리 겹침이 자연스럽게)
  const solid = walls.filter((w) => w.kind !== 'open').sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'exterior' ? -1 : 1));
  const open = walls.filter((w) => w.kind === 'open');
  return (
    <g className="walls">
      {solid.map((w) => {
        const r = wallRect(w);
        const selected = w.id === selectedId;
        return (
          <rect
            key={w.id}
            className={`wall wall-${w.kind}`}
            x={r.x} y={r.y} width={r.w} height={r.h}
            fill={selected ? 'var(--brand)' : w.kind === 'exterior' ? '#39424e' : '#6f7985'}
            onPointerDown={onWallDown && ((e) => onWallDown(e, w))}
          />
        );
      })}
      {open.map((w) => {
        const selected = w.id === selectedId;
        const [x1, y1, x2, y2] = w.axis === 'h' ? [w.start, w.line, w.end, w.line] : [w.line, w.start, w.line, w.end];
        return (
          <g key={w.id} className="wall wall-open" onPointerDown={onWallDown && ((e) => onWallDown(e, w))}>
            {/* 넓은 투명 영역으로 누르기 쉽게 */}
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={16 * px} />
            <line
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={selected ? 'var(--brand)' : '#9aa3ad'}
              strokeWidth={(selected ? 3 : 1.5) * px}
              strokeDasharray={`${8 * px} ${6 * px}`}
            />
          </g>
        );
      })}
    </g>
  );
});
