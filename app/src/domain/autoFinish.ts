import type { Id, Opening, Plan, Room } from './types';
import { buildWalls, sortedPair, type Wall } from './walls';
import { checkOpening, fitOffset, makeOpening } from './openings';
import { furnishRoom } from './furniture';
import { isOutdoor } from './area';

/** 다른 방으로 이어지는 "중심 공간" */
const HUBS = new Set<Room['type']>(['living', 'kitchen', 'entry']);
/** 문 없이 열어 두는 방 쌍 */
const OPEN_TYPES = new Set<Room['type']>(['living', 'kitchen']);

function roomSide(room: Room, wall: Wall): 1 | -1 {
  const c = wall.axis === 'h' ? room.y + room.h / 2 : room.x + room.w / 2;
  return c > wall.line ? 1 : -1;
}

function tryAdd(plan: Plan, o: Opening): Plan {
  return checkOpening(plan, o).ok ? { ...plan, openings: [...plan.openings, o] } : plan;
}

/** 벽 중 방(들)이 실제로 맞닿은 구간 */
function sharedSpan(wall: Wall, ...rooms: Room[]): Wall | null {
  let start = wall.start;
  let end = wall.end;
  for (const r of rooms) {
    const [a, b] = wall.axis === 'h' ? [r.x, r.x + r.w] : [r.y, r.y + r.h];
    start = Math.max(start, a);
    end = Math.min(end, b);
  }
  return end > start ? { ...wall, start, end } : null;
}

/** 구간 한쪽 끝 가까이 (모서리에서 150mm) 에 놓을 위치 */
function nearCorner(span: Wall, width: number): number | null {
  return fitOffset(span, span.start + 150 + width / 2, width);
}

function isFacingOutdoor(plan: Plan, wall: Wall): boolean {
  return wall.rooms.some((id) => {
    const r = plan.rooms.find((x) => x.id === id);
    return r && isOutdoor(r);
  });
}

let seq = 0;
const nextId = (p: string): Id => `${p}_auto${++seq}`;

/**
 * 방 배치만 있는 평면에 기본 창·문·가구를 채운다.
 * - 거실·주방 사이 벽은 열기
 * - 현관 외벽에 현관문, 나머지 방은 중심 공간(거실·주방·현관) 쪽 벽에 문
 * - 실내 방마다 가장 긴 외벽 가운데 창 (욕실은 고창, 데크 쪽 거실은 통창)
 * - 방 종류별 기본 가구
 */
export function autoFinish(input: Plan, { furniture = true } = {}): Plan {
  let plan: Plan = { ...input };
  const indoor = plan.rooms.filter((r) => !isOutdoor(r));
  const byId = new Map(plan.rooms.map((r) => [r.id, r]));

  // 1) 거실·주방 사이 열기
  let walls = buildWalls(plan);
  const open = [...plan.openWalls];
  for (const w of walls) {
    if (w.kind !== 'interior') continue;
    for (const [a, b] of w.pairs) {
      const ra = byId.get(a);
      const rb = byId.get(b);
      if (ra && rb && OPEN_TYPES.has(ra.type) && OPEN_TYPES.has(rb.type)) open.push(sortedPair(a, b));
    }
  }
  plan = { ...plan, openWalls: open };
  walls = buildWalls(plan);

  // 2) 현관문
  for (const r of indoor.filter((x) => x.type === 'entry')) {
    const ext = walls
      .filter((w) => w.kind === 'exterior' && w.rooms.includes(r.id))
      .map((w) => sharedSpan(w, r))
      .filter((w): w is Wall => !!w)
      .sort((a, b) => b.end - b.start - (a.end - a.start));
    const w = ext[0];
    if (!w) continue;
    const o = makeOpening('entrance-door', w, (w.start + w.end) / 2, nextId('op'));
    const offset = fitOffset(w, o.offset, o.width);
    if (offset !== null) plan = tryAdd(plan, { ...o, offset, swing: roomSide(r, w), hinge: 'start' });
  }

  // 현관이 없으면 (쉼터 등) 주방, 없으면 거실 외벽에 현관문
  if (!indoor.some((x) => x.type === 'entry')) {
    const host = indoor.find((x) => x.type === 'kitchen') ?? indoor.find((x) => x.type === 'living');
    if (host) {
      const spans = walls
        .filter((w) => w.kind === 'exterior' && w.rooms.includes(host.id) && !isFacingOutdoor(plan, w))
        .map((w) => sharedSpan(w, host))
        .filter((w): w is Wall => !!w)
        .sort((a, b) => a.end - a.start - (b.end - b.start));
      for (const w of spans) {
        const o = makeOpening('entrance-door', w, (w.start + w.end) / 2, nextId('op'));
        const offset = fitOffset(w, o.offset, o.width);
        if (offset === null) continue;
        const before = plan.openings.length;
        plan = tryAdd(plan, { ...o, offset, swing: roomSide(host, w), hinge: 'start' });
        if (plan.openings.length > before) break;
      }
    }
  }

  // 3) 방문: 중심 공간이 아닌 방 → 맞닿은 중심 공간 쪽 내벽
  for (const r of indoor) {
    if (HUBS.has(r.type)) continue;
    // 이 방과 이웃 방이 맞닿은 구간 후보 (중심 공간 이웃 우선, 긴 구간 우선)
    const spans: { span: Wall; hub: boolean }[] = [];
    for (const w of walls) {
      if (w.kind !== 'interior' || !w.rooms.includes(r.id)) continue;
      for (const [a, b] of w.pairs) {
        const otherId = a === r.id ? b : b === r.id ? a : null;
        const other = otherId ? byId.get(otherId) : undefined;
        if (!other) continue;
        const span = sharedSpan(w, r, other);
        if (span) spans.push({ span, hub: HUBS.has(other.type) });
      }
    }
    spans.sort((x, y) => Number(y.hub) - Number(x.hub) || y.span.end - y.span.start - (x.span.end - x.span.start));
    const subtype = r.type === 'dress' || r.type === 'utility' || r.type === 'storage' ? 'slide-door' : 'swing-door';
    for (const { span } of spans) {
      const probe = makeOpening(subtype, span, span.start, nextId('op'));
      const offset = nearCorner(span, probe.width);
      if (offset === null) continue;
      const door = { ...probe, offset, ...(subtype === 'swing-door' ? { swing: roomSide(r, span), hinge: 'start' as const } : {}) };
      const before = plan.openings.length;
      plan = tryAdd(plan, door);
      if (plan.openings.length > before) break;
    }
  }

  // 4) 창
  for (const r of indoor) {
    if (r.type === 'entry' || r.type === 'storage') continue;
    const ext = walls
      .filter((w) => w.kind === 'exterior' && w.rooms.includes(r.id))
      .map((w) => sharedSpan(w, r))
      .filter((w): w is Wall => !!w)
      .sort((a, b) => b.end - b.start - (a.end - a.start));
    const w = ext[0];
    if (!w) continue;
    const len = w.end - w.start;
    let subtype = 'slide-window';
    if (r.type === 'bath' || r.type === 'dress' || r.type === 'utility') subtype = 'high-window';
    else if (r.type === 'living' && isFacingOutdoor(plan, w)) subtype = 'full-window';
    const o = makeOpening(subtype, w, (w.start + w.end) / 2, nextId('op'));
    const width = Math.min(o.width, Math.max(600, Math.floor((len - 600) / 100) * 100));
    const offset = fitOffset(w, (w.start + w.end) / 2, width);
    if (offset !== null) plan = tryAdd(plan, { ...o, width, offset });
  }

  // 5) 가구
  if (furniture) {
    let items = [...plan.furniture];
    for (const r of indoor) items = [...items, ...furnishRoom(r, items)];
    plan = { ...plan, furniture: items };
  }
  return plan;
}
