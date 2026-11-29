import type { Preview } from './useRoomGestures';
import { formatM2, mm2ToM2 } from '../domain/area';

/** 그리기·이동·크기 조절 중인 사각형 + 실시간 치수 */
export function RectPreview({ preview, px }: { preview: Preview; px: number }) {
  const { rect: r, valid } = preview;
  if (r.w <= 0 || r.h <= 0) return null;
  const color = valid ? 'var(--brand)' : '#d64545';
  const fs = 13 * px;
  const label = `${r.w.toLocaleString()} × ${r.h.toLocaleString()} mm · ${formatM2(mm2ToM2(r.w * r.h))}`;
  const labelW = label.length * fs * 0.55 + 16 * px;
  const lx = r.x + r.w / 2;
  const ly = r.y - 14 * px;
  return (
    <g className="rect-preview" pointerEvents="none">
      <rect
        x={r.x} y={r.y} width={r.w} height={r.h}
        fill={valid ? 'rgba(31,78,121,0.12)' : 'rgba(214,69,69,0.15)'}
        stroke={color} strokeWidth={2 * px} strokeDasharray={`${6 * px} ${4 * px}`}
      />
      <rect x={lx - labelW / 2} y={ly - fs * 1.1} width={labelW} height={fs * 1.6} rx={4 * px} fill={color} />
      <text x={lx} y={ly} fontSize={fs} textAnchor="middle" fill="#fff" fontWeight={600}>{label}</text>
    </g>
  );
}
