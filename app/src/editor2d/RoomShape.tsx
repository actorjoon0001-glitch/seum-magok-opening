import { memo } from 'react';
import type { Room } from '../domain/types';
import { roomTypeDef } from '../domain/catalog/rooms';
import { formatM2, roomAreaM2 } from '../domain/area';

interface Props {
  room: Room;
  px: number;
  /** 이동 중일 때 원래 자리를 흐리게 */
  ghost: boolean;
  onPointerDown?: (e: React.PointerEvent) => void;
}

export const RoomShape = memo(function RoomShape({ room: r, px, ghost, onPointerDown }: Props) {
  const def = roomTypeDef(r.type);
  const fontSize = Math.min(14 * px, r.w / 6, r.h / 4);
  const cx = r.x + r.w / 2;
  const deck = r.type === 'deck';
  return (
    <g className="room" opacity={ghost ? 0.35 : 1} onPointerDown={onPointerDown}>
      <rect
        x={r.x} y={r.y} width={r.w} height={r.h}
        fill={deck ? 'url(#deck)' : def.fill}
        stroke={deck ? '#a88d6a' : 'none'}
        strokeWidth={1.25 * px}
        strokeDasharray={deck ? `${6 * px} ${4 * px}` : undefined}
      />
      {deck && <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={def.fill} opacity={0.6} pointerEvents="none" />}
      <text x={cx} y={r.y + r.h / 2} fontSize={fontSize} textAnchor="middle" className="room-label">
        <tspan x={cx} dy={-fontSize * 0.2}>{r.name}</tspan>
        <tspan x={cx} dy={fontSize * 1.25} className="room-area">{formatM2(roomAreaM2(r))}</tspan>
      </text>
    </g>
  );
});
