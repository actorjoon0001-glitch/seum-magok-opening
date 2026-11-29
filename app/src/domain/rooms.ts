import { rectFromPoints, rectsOverlap, snap } from './geometry';
import { roomTypeDef } from './catalog/rooms';
import { newId } from './ids';
import { josa } from './korean';
import { carryFurniture, carryOpenings } from './attachments';
import { pruneOpenings } from './prune';
import { rectContainsPoint } from './geometry';
import type { Id, Plan, Rect, Room, RoomType } from './types';

/** 방 최소 크기 mm */
export const MIN_ROOM = 600;

export type Handle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';
export const HANDLES: readonly Handle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

/** 이동량을 격자로 맞춰 이동 (원래 위치의 정렬을 유지) */
export function moveRect(r: Rect, dx: number, dy: number, grid: number): Rect {
  return { ...r, x: r.x + snap(dx, grid), y: r.y + snap(dy, grid) };
}

/** 핸들을 (wx, wy) 로 끌어 크기 조절. 반대쪽 변은 고정, 최소 크기 보장 */
export function resizeRect(r: Rect, handle: Handle, wx: number, wy: number, grid: number, min = MIN_ROOM): Rect {
  let x1 = r.x;
  let y1 = r.y;
  let x2 = r.x + r.w;
  let y2 = r.y + r.h;
  const sx = snap(wx, grid);
  const sy = snap(wy, grid);
  if (handle.includes('w')) x1 = Math.min(sx, x2 - min);
  if (handle.includes('e')) x2 = Math.max(sx, x1 + min);
  if (handle.includes('n')) y1 = Math.min(sy, y2 - min);
  if (handle.includes('s')) y2 = Math.max(sy, y1 + min);
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

/** 드래그 두 점 → 격자에 맞춘 사각형 */
export function drawRect(ax: number, ay: number, bx: number, by: number, grid: number): Rect {
  return rectFromPoints(snap(ax, grid), snap(ay, grid), snap(bx, grid), snap(by, grid));
}

export function overlappingRooms(rooms: readonly Room[], rect: Rect, excludeId?: Id): Room[] {
  return rooms.filter((r) => r.id !== excludeId && rectsOverlap(r, rect));
}

export type PlaceCheck = { ok: true } | { ok: false; reason: string };

/** 방을 이 자리에 둘 수 있는지 */
export function checkPlacement(rooms: readonly Room[], rect: Rect, excludeId?: Id): PlaceCheck {
  if (rect.w < MIN_ROOM || rect.h < MIN_ROOM) {
    return { ok: false, reason: `방은 가로·세로 ${MIN_ROOM}mm 이상이어야 합니다.` };
  }
  const hits = overlappingRooms(rooms, rect, excludeId);
  if (hits.length > 0) {
    return { ok: false, reason: `${josa(hits.map((h) => h.name).join(', '), '과', '와')} 겹칩니다.` };
  }
  return { ok: true };
}

/** 같은 종류가 있으면 "침실2", "침실3" … */
export function nextRoomName(rooms: readonly Room[], type: RoomType): string {
  const label = roomTypeDef(type).label;
  const names = new Set(rooms.map((r) => r.name));
  if (!names.has(label)) return label;
  for (let i = 2; ; i++) {
    if (!names.has(`${label}${i}`)) return `${label}${i}`;
  }
}

export type PlanResult = { ok: true; plan: Plan } | { ok: false; reason: string };

export function addRoom(plan: Plan, rect: Rect, type: RoomType, id: Id = newId('room')): PlanResult {
  const check = checkPlacement(plan.rooms, rect);
  if (!check.ok) return check;
  const room: Room = { id, type, name: nextRoomName(plan.rooms, type), ...rect };
  return { ok: true, plan: { ...plan, rooms: [...plan.rooms, room] } };
}

export type RoomPatch = Partial<Omit<Room, 'id'>>;

export function updateRoom(plan: Plan, id: Id, patch: RoomPatch): PlanResult {
  const current = plan.rooms.find((r) => r.id === id);
  if (!current) return { ok: false, reason: '방을 찾을 수 없습니다.' };
  const next: Room = { ...current, ...patch, id };
  const geometryChanged = next.x !== current.x || next.y !== current.y || next.w !== current.w || next.h !== current.h;
  if (geometryChanged) {
    const check = checkPlacement(plan.rooms, next, id);
    if (!check.ok) return check;
  }
  if (!next.name.trim()) return { ok: false, reason: '방 이름을 입력해 주세요.' };
  let result: Plan = { ...plan, rooms: plan.rooms.map((r) => (r.id === id ? next : r)) };
  if (geometryChanged) {
    result = {
      ...result,
      openings: carryOpenings(plan.openings, current, next),
      furniture: carryFurniture(plan.furniture, current, next),
    };
    result = pruneOpenings(result);
  }
  return { ok: true, plan: result };
}

/** 방 삭제 + 그 방이 걸린 오픈벽, 방 안 가구, 벽이 사라진 창·문 정리 */
export function removeRoom(plan: Plan, id: Id): Plan {
  const room = plan.rooms.find((r) => r.id === id);
  return pruneOpenings({
    ...plan,
    rooms: plan.rooms.filter((r) => r.id !== id),
    openWalls: plan.openWalls.filter(([a, b]) => a !== id && b !== id),
    furniture: room ? plan.furniture.filter((f) => !rectContainsPoint(room, f.x, f.y)) : plan.furniture,
  });
}
