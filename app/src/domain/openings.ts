import type { Id, Opening, Plan } from './types';
import { buildWalls, projectToWall, type Wall } from './walls';
import { openingDef } from './catalog/openings';
import { snap } from './geometry';
import { newId } from './ids';

/** 개구부 위치 스냅 단위 mm */
export const OPENING_SNAP = 50;
/** 벽 끝에서 띄울 최소 거리 mm */
export const OPENING_MARGIN = 50;

export function openingSpan(o: Pick<Opening, 'offset' | 'width'>): [number, number] {
  return [o.offset - o.width / 2, o.offset + o.width / 2];
}

/** 개구부가 붙은 벽 (열린 벽은 제외) */
export function hostWall(walls: readonly Wall[], o: Opening): Wall | undefined {
  const [a, b] = openingSpan(o);
  return walls.find((w) => w.kind !== 'open' && w.axis === o.axis && w.line === o.line && w.start <= a && b <= w.end);
}

export type OpeningCheck = { ok: true } | { ok: false; reason: string };

export function checkOpening(plan: Plan, o: Opening, walls: readonly Wall[] = buildWalls(plan)): OpeningCheck {
  if (o.width < 300) return { ok: false, reason: '폭은 300mm 이상이어야 합니다.' };
  if (o.height < 300) return { ok: false, reason: '높이는 300mm 이상이어야 합니다.' };
  if (o.sill < 0 || o.sill + o.height > plan.settings.wallHeight) {
    return { ok: false, reason: `창대+높이가 벽 높이(${plan.settings.wallHeight}mm)를 넘습니다.` };
  }
  if (!hostWall(walls, o)) return { ok: false, reason: '벽 위에 놓아야 하고, 벽 길이를 벗어날 수 없습니다.' };
  const [a, b] = openingSpan(o);
  const clash = plan.openings.find((p) => {
    if (p.id === o.id || p.axis !== o.axis || p.line !== o.line) return false;
    const [c, d] = openingSpan(p);
    return a < d && c < b;
  });
  if (clash) return { ok: false, reason: '다른 창·문과 겹칩니다.' };
  return { ok: true };
}

/** 점 근처의 벽 (열린 벽 제외) */
export function nearestWall(walls: readonly Wall[], x: number, y: number, maxDist: number) {
  let best: { wall: Wall; offset: number; dist: number } | null = null;
  for (const w of walls) {
    if (w.kind === 'open') continue;
    const p = projectToWall(w, x, y);
    if (p.dist <= maxDist && (!best || p.dist < best.dist)) best = { wall: w, ...p };
  }
  return best;
}

/** 벽 위 위치를 스냅하고 벽 안에 들어오도록 보정 */
export function fitOffset(wall: Wall, offset: number, width: number): number | null {
  const min = wall.start + width / 2 + OPENING_MARGIN;
  const max = wall.end - width / 2 - OPENING_MARGIN;
  if (min > max) return null;
  return Math.min(max, Math.max(min, snap(offset, OPENING_SNAP)));
}

/** 카탈로그 기본값으로 새 개구부 */
export function makeOpening(subtype: string, wall: Wall, offset: number, id: Id = newId('op')): Opening {
  const def = openingDef(subtype);
  return {
    id, kind: def.kind, subtype, axis: wall.axis, line: wall.line, offset,
    width: def.width, height: def.height, sill: def.sill,
    ...(def.symbol === 'swing' ? { hinge: 'start' as const, swing: (wall.outside === 0 ? 1 : (-wall.outside as 1 | -1)) } : {}),
  };
}

export type OpeningResult = { ok: true; plan: Plan } | { ok: false; reason: string };

export function addOpening(plan: Plan, o: Opening): OpeningResult {
  const c = checkOpening(plan, o);
  if (!c.ok) return c;
  return { ok: true, plan: { ...plan, openings: [...plan.openings, o] } };
}

export function updateOpening(plan: Plan, id: Id, patch: Partial<Omit<Opening, 'id'>>): OpeningResult {
  const cur = plan.openings.find((o) => o.id === id);
  if (!cur) return { ok: false, reason: '창·문을 찾을 수 없습니다.' };
  const next = { ...cur, ...patch };
  const c = checkOpening(plan, next);
  if (!c.ok) return c;
  return { ok: true, plan: { ...plan, openings: plan.openings.map((o) => (o.id === id ? next : o)) } };
}

export function removeOpening(plan: Plan, id: Id): Plan {
  return { ...plan, openings: plan.openings.filter((o) => o.id !== id) };
}
