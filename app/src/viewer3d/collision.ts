import type { Opening } from '../domain/types';
import type { Wall } from '../domain/walls';
import { hostWall, openingSpan } from '../domain/openings';

/**
 * 1인칭 걷기 충돌 판정 (도면 mm 좌표).
 * 벽(두께 + 몸 반지름) 안이면 막힘. 단, 문 폭 안은 통과.
 */
export function makeCollider(walls: readonly Wall[], openings: readonly Opening[], radius = 250) {
  const solid = walls.filter((w) => w.kind !== 'open');
  const doors = openings.filter((o) => o.kind === 'door' || o.sill === 0);
  const doorSpans = new Map<string, [number, number][]>();
  for (const d of doors) {
    const w = hostWall(solid, d);
    if (!w) continue;
    const list = doorSpans.get(w.id) ?? [];
    const [a, b] = openingSpan(d);
    list.push([a + radius * 0.4, b - radius * 0.4]);
    doorSpans.set(w.id, list);
  }
  return function blocked(x: number, y: number): boolean {
    for (const w of solid) {
      const along = w.axis === 'h' ? x : y;
      const across = w.axis === 'h' ? y : x;
      const half = w.thickness / 2 + radius;
      if (Math.abs(across - w.line) > half) continue;
      if (along < w.start - half || along > w.end + half) continue;
      const spans = doorSpans.get(w.id);
      if (spans?.some(([a, b]) => along > a && along < b)) continue;
      return true;
    }
    return false;
  };
}
