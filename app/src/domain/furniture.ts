import type { Furniture, Id, Plan, Rect, Room } from './types';
import { furnitureDef, ROOM_SETS, type SetItem } from './catalog/furniture';
import { rectsOverlap, snap } from './geometry';
import { newId } from './ids';

export const FURNITURE_SNAP = 50;

/** 회전을 반영한 평면 크기 */
export function footprintSize(f: Pick<Furniture, 'kind' | 'rotation'>): [number, number] {
  const def = furnitureDef(f.kind);
  const quarter = ((Math.round(f.rotation / 90) % 4) + 4) % 4;
  return quarter % 2 === 0 ? [def.w, def.d] : [def.d, def.w];
}

export function footprint(f: Furniture): Rect {
  const [w, h] = footprintSize(f);
  return { x: f.x - w / 2, y: f.y - h / 2, w, h };
}

export function normalizeRotation(deg: number): number {
  return ((Math.round(deg / 90) * 90) % 360 + 360) % 360;
}

export function makeFurniture(kind: string, x: number, y: number, rotation = 0, id: Id = newId('fu')): Furniture {
  return { id, kind, x: snap(x, FURNITURE_SNAP), y: snap(y, FURNITURE_SNAP), rotation: normalizeRotation(rotation) };
}

export function addFurniture(plan: Plan, f: Furniture): Plan {
  return { ...plan, furniture: [...plan.furniture, f] };
}

export function updateFurniture(plan: Plan, id: Id, patch: Partial<Omit<Furniture, 'id'>>): Plan {
  return {
    ...plan,
    furniture: plan.furniture.map((f) =>
      f.id === id ? { ...f, ...patch, ...(patch.rotation !== undefined ? { rotation: normalizeRotation(patch.rotation) } : {}) } : f,
    ),
  };
}

export function removeFurniture(plan: Plan, id: Id): Plan {
  return { ...plan, furniture: plan.furniture.filter((f) => f.id !== id) };
}

/** 벽 안쪽 여유 (벽 중심선 → 마감면) */
const INSET = 100;

/** 세트 항목을 방 안에 놓을 위치·회전. 회전은 "등"이 붙는 벽을 향하게 */
function placeItem(room: Room, item: SetItem): Furniture | null {
  const def = furnitureDef(item.kind);
  const inner = { x: room.x + INSET, y: room.y + INSET, w: room.w - INSET * 2, h: room.h - INSET * 2 };
  const rotation = { top: 0, right: 90, bottom: 180, left: 270, center: 0 }[item.wall];
  const [fw, fh] = rotation % 180 === 0 ? [def.w, def.d] : [def.d, def.w];
  if (fw > inner.w || fh > inner.h) return null;
  const alongPos = (lo: number, len: number, size: number) =>
    item.along === 'start' ? lo + size / 2 : item.along === 'end' ? lo + len - size / 2 : lo + len / 2;
  let x: number;
  let y: number;
  switch (item.wall) {
    case 'top': x = alongPos(inner.x, inner.w, fw); y = inner.y + fh / 2; break;
    case 'bottom': x = alongPos(inner.x, inner.w, fw); y = inner.y + inner.h - fh / 2; break;
    case 'left': x = inner.x + fw / 2; y = alongPos(inner.y, inner.h, fh); break;
    case 'right': x = inner.x + inner.w - fw / 2; y = alongPos(inner.y, inner.h, fh); break;
    default: x = inner.x + inner.w / 2; y = inner.y + inner.h / 2;
  }
  return { id: newId('fu'), kind: item.kind, x, y, rotation };
}

/** 방 종류별 기본 가구 세트를 놓는다. 서로 겹치거나 들어가지 않는 항목은 건너뜀 */
export function furnishRoom(room: Room, existing: readonly Furniture[] = []): Furniture[] {
  const set = ROOM_SETS[room.type] ?? [];
  const placed: Furniture[] = [];
  for (const item of set) {
    const f = placeItem(room, item);
    if (!f) continue;
    const rect = footprint(f);
    if ([...existing, ...placed].some((o) => rectsOverlap(footprint(o), rect))) continue;
    placed.push(f);
  }
  return placed;
}
