import type { Rect, Room } from './types';
import { boundsOf } from './geometry';
import { isOutdoor } from './area';

export interface DimensionSet {
  /** 실내(데크 제외) 외곽 */
  bounds: Rect;
  /** 위쪽 치수선: 방 경계 x 좌표 (정렬, 중복 제거) */
  xs: number[];
  /** 왼쪽 치수선: 방 경계 y 좌표 */
  ys: number[];
}

/** 벽 중심선 기준 치수 (데크 제외) */
export function planDimensions(rooms: readonly Room[]): DimensionSet | null {
  const indoor = rooms.filter((r) => !isOutdoor(r));
  const bounds = boundsOf(indoor);
  if (!bounds) return null;
  const uniq = (v: number[]) => [...new Set(v)].sort((a, b) => a - b);
  return {
    bounds,
    xs: uniq(indoor.flatMap((r) => [r.x, r.x + r.w])),
    ys: uniq(indoor.flatMap((r) => [r.y, r.y + r.h])),
  };
}

/** 치수 글자: 1,234 */
export function formatMm(mm: number): string {
  return Math.round(mm).toLocaleString('ko-KR');
}
