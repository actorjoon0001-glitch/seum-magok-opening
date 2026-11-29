import type { Opening } from '../domain/types';
import type { Wall } from '../domain/walls';
import { openingSpan } from '../domain/openings';

/** 벽 방향 구간 [start,end] × 높이 [bottom,top] 인 벽 조각 (mm) */
export interface WallPiece {
  start: number;
  end: number;
  bottom: number;
  top: number;
}

/**
 * 창·문 자리를 비운 벽 조각들. 벽 양 끝은 두께 절반씩 늘려 모서리를 채운다.
 * openings 는 이 벽에 붙은 것만 넘긴다.
 */
export function wallPieces(wall: Wall, openings: readonly Opening[], height: number): WallPiece[] {
  const ext = wall.thickness / 2;
  const start = wall.start - ext;
  const end = wall.end + ext;
  const sorted = [...openings].sort((a, b) => a.offset - b.offset);
  const pieces: WallPiece[] = [];
  let cursor = start;
  for (const o of sorted) {
    const [a, b] = openingSpan(o);
    if (a > cursor) pieces.push({ start: cursor, end: a, bottom: 0, top: height });
    if (o.sill > 0) pieces.push({ start: a, end: b, bottom: 0, top: o.sill });
    const head = o.sill + o.height;
    if (head < height) pieces.push({ start: a, end: b, bottom: head, top: height });
    cursor = Math.max(cursor, b);
  }
  if (end > cursor) pieces.push({ start: cursor, end, bottom: 0, top: height });
  return pieces;
}
