import type { Furniture, Opening, Rect } from './types';
import { rectContainsPoint } from './geometry';

/**
 * 방이 이동·크기 조절될 때 그 방 변에 붙은 창·문과 방 안 가구를 함께 옮긴다.
 * - 이동: 모두 같은 거리만큼 평행이동
 * - 크기 조절: 움직인 변의 창·문만 변을 따라가고, 위치(offset)는 새 변 길이 안으로 보정
 */
export function carryOpenings(openings: readonly Opening[], from: Rect, to: Rect): Opening[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const moved = from.w === to.w && from.h === to.h;
  return openings.map((o) => {
    const edge = edgeOf(o, from);
    if (!edge) return o;
    if (moved) {
      return o.axis === 'h' ? { ...o, line: o.line + dy, offset: o.offset + dx } : { ...o, line: o.line + dx, offset: o.offset + dy };
    }
    const newLine = { top: to.y, bottom: to.y + to.h, left: to.x, right: to.x + to.w }[edge];
    const [lo, hi] = o.axis === 'h' ? [to.x, to.x + to.w] : [to.y, to.y + to.h];
    const half = o.width / 2;
    const offset = hi - lo < o.width ? (lo + hi) / 2 : Math.min(hi - half, Math.max(lo + half, o.offset));
    return { ...o, line: newLine, offset };
  });
}

function edgeOf(o: Opening, r: Rect): 'top' | 'bottom' | 'left' | 'right' | null {
  const a = o.offset - o.width / 2;
  const b = o.offset + o.width / 2;
  if (o.axis === 'h' && a >= r.x && b <= r.x + r.w) {
    if (o.line === r.y) return 'top';
    if (o.line === r.y + r.h) return 'bottom';
  }
  if (o.axis === 'v' && a >= r.y && b <= r.y + r.h) {
    if (o.line === r.x) return 'left';
    if (o.line === r.x + r.w) return 'right';
  }
  return null;
}

/** 방 이동 시 방 안 가구도 이동 (크기 조절 때는 그대로) */
export function carryFurniture(items: readonly Furniture[], from: Rect, to: Rect): Furniture[] {
  if (from.w !== to.w || from.h !== to.h) return [...items];
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return items.map((f) => (rectContainsPoint(from, f.x, f.y) ? { ...f, x: f.x + dx, y: f.y + dy } : f));
}
