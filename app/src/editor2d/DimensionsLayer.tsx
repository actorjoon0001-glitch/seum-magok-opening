import { memo } from 'react';
import type { Room } from '../domain/types';
import { formatMm, planDimensions } from '../domain/dimensions';

interface Props {
  rooms: Room[];
  px: number;
  /** 선택된 방이 있으면 그 방 치수도 */
  focus?: Room;
}

/** 위·왼쪽 치수선 (벽 중심선 기준): 안쪽 줄 = 방 분할, 바깥 줄 = 전체 */
export const DimensionsLayer = memo(function DimensionsLayer({ rooms, px, focus }: Props) {
  const dims = planDimensions(rooms);
  if (!dims) return null;
  const { bounds: b, xs, ys } = dims;
  const gap = 28 * px;
  const fs = 11 * px;
  const tick = 5 * px;
  const color = '#5d6876';

  const hChain = (vals: number[], y: number, key: string) => (
    <g key={key}>
      <line x1={vals[0]} y1={y} x2={vals[vals.length - 1]} y2={y} stroke={color} strokeWidth={px} />
      {vals.map((x) => (
        <line key={x} x1={x - tick} y1={y + tick} x2={x + tick} y2={y - tick} stroke={color} strokeWidth={1.4 * px} />
      ))}
      {vals.slice(1).map((x, i) => {
        const len = x - vals[i];
        return len * (1 / px) > 34 ? (
          <text key={x} x={(x + vals[i]) / 2} y={y - 4 * px} fontSize={fs} textAnchor="middle" fill={color}>{formatMm(len)}</text>
        ) : null;
      })}
    </g>
  );
  const vChain = (vals: number[], x: number, key: string) => (
    <g key={key}>
      <line x1={x} y1={vals[0]} x2={x} y2={vals[vals.length - 1]} stroke={color} strokeWidth={px} />
      {vals.map((y) => (
        <line key={y} x1={x - tick} y1={y + tick} x2={x + tick} y2={y - tick} stroke={color} strokeWidth={1.4 * px} />
      ))}
      {vals.slice(1).map((y, i) => {
        const len = y - vals[i];
        const cy = (y + vals[i]) / 2;
        return len * (1 / px) > 34 ? (
          <text key={y} x={x - 4 * px} y={cy} fontSize={fs} textAnchor="middle" fill={color} transform={`rotate(-90 ${x - 4 * px} ${cy})`}>{formatMm(len)}</text>
        ) : null;
      })}
    </g>
  );

  // 데크 등 바깥 요소와 겹치지 않도록 전체 방 경계 밖에 그린다
  const top = Math.min(...rooms.map((r) => r.y)) - 100;
  const left = Math.min(...rooms.map((r) => r.x)) - 100;

  return (
    <g className="dimensions" pointerEvents="none">
      {xs.length > 2 && hChain(xs, top - gap, 'hi')}
      {hChain([b.x, b.x + b.w], top - gap * 2, 'ho')}
      {ys.length > 2 && vChain(ys, left - gap, 'vi')}
      {vChain([b.y, b.y + b.h], left - gap * 2, 'vo')}
      {focus && (
        <g>
          {hChain([focus.x, focus.x + focus.w], focus.y + focus.h + gap * 0.9, 'fh')}
          {vChain([focus.y, focus.y + focus.h], focus.x + focus.w + gap * 0.9, 'fv')}
        </g>
      )}
    </g>
  );
});
