import { describe, expect, it } from 'vitest';
import { addRoom, checkPlacement, drawRect, MIN_ROOM, moveRect, nextRoomName, removeRoom, resizeRect, updateRoom } from './rooms';
import { emptyPlan } from './defaults';
import type { Plan, Room } from './types';

const room = (id: string, x: number, y: number, w: number, h: number, type: Room['type'] = 'bedroom'): Room => ({
  id, type, name: id, x, y, w, h,
});

const planWith = (...rooms: Room[]): Plan => ({ ...emptyPlan(), rooms });

describe('moveRect', () => {
  it('이동량을 격자로 맞춘다', () => {
    expect(moveRect({ x: 0, y: 0, w: 3000, h: 3000 }, 149, 260, 100)).toEqual({ x: 100, y: 300, w: 3000, h: 3000 });
  });
  it('격자에서 벗어난 방도 원래 어긋남을 유지', () => {
    expect(moveRect({ x: 50, y: 0, w: 100, h: 100 }, 100, 0, 100).x).toBe(150);
  });
});

describe('resizeRect', () => {
  const r = { x: 0, y: 0, w: 3000, h: 3000 };
  it('동쪽 핸들은 오른쪽 변만 움직인다', () => {
    expect(resizeRect(r, 'e', 4140, 999, 100)).toEqual({ x: 0, y: 0, w: 4100, h: 3000 });
  });
  it('북서 핸들은 왼쪽·위 변을 움직이고 반대쪽은 고정', () => {
    expect(resizeRect(r, 'nw', -500, 1000, 100)).toEqual({ x: -500, y: 1000, w: 3500, h: 2000 });
  });
  it('반대편을 넘어가도 최소 크기를 지킨다', () => {
    const out = resizeRect(r, 'w', 5000, 0, 100);
    expect(out.w).toBe(MIN_ROOM);
    expect(out.x + out.w).toBe(3000);
  });
});

describe('drawRect', () => {
  it('어느 방향으로 끌어도 격자에 맞는 사각형', () => {
    expect(drawRect(3040, 2960, 10, -20, 100)).toEqual({ x: 0, y: 0, w: 3000, h: 3000 });
  });
});

describe('checkPlacement', () => {
  const rooms = [room('A', 0, 0, 3000, 3000)];
  it('맞닿는 건 허용', () => {
    expect(checkPlacement(rooms, { x: 3000, y: 0, w: 2000, h: 2000 }).ok).toBe(true);
  });
  it('겹치면 거부하고 이유에 방 이름', () => {
    const c = checkPlacement(rooms, { x: 2000, y: 0, w: 2000, h: 2000 });
    expect(c.ok).toBe(false);
    if (!c.ok) expect(c.reason).toContain('A');
  });
  it('최소 크기 미만 거부', () => {
    expect(checkPlacement([], { x: 0, y: 0, w: 500, h: 2000 }).ok).toBe(false);
  });
  it('자기 자신은 겹침 검사에서 제외', () => {
    expect(checkPlacement(rooms, { x: 100, y: 0, w: 3000, h: 3000 }, 'A').ok).toBe(true);
  });
});

describe('방 추가·수정·삭제', () => {
  it('이름은 종류 + 번호', () => {
    const rooms = [{ ...room('a', 0, 0, 1000, 1000), name: '침실' }, { ...room('b', 0, 0, 1000, 1000), name: '침실2' }];
    expect(nextRoomName(rooms, 'bedroom')).toBe('침실3');
    expect(nextRoomName(rooms, 'bath')).toBe('욕실');
  });

  it('addRoom: 자리가 비면 추가', () => {
    const res = addRoom(planWith(), { x: 0, y: 0, w: 3000, h: 3000 }, 'living', 'new');
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.plan.rooms[0]).toMatchObject({ id: 'new', type: 'living', name: '거실' });
  });

  it('addRoom: 겹치면 원본 그대로 거부', () => {
    const plan = planWith(room('A', 0, 0, 3000, 3000));
    expect(addRoom(plan, { x: 1000, y: 1000, w: 3000, h: 3000 }, 'bath').ok).toBe(false);
  });

  it('updateRoom: 크기 변경 시 겹침 검사, 이름·종류만 바꿀 땐 통과', () => {
    const plan = planWith(room('A', 0, 0, 3000, 3000), room('B', 3000, 0, 3000, 3000));
    expect(updateRoom(plan, 'A', { w: 4000 }).ok).toBe(false);
    const res = updateRoom(plan, 'A', { name: '안방', type: 'bedroom' });
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.plan.rooms[0].name).toBe('안방');
  });

  it('updateRoom: 빈 이름 거부', () => {
    expect(updateRoom(planWith(room('A', 0, 0, 3000, 3000)), 'A', { name: '  ' }).ok).toBe(false);
  });

  it('removeRoom: 관련 오픈벽도 정리', () => {
    const plan: Plan = { ...planWith(room('A', 0, 0, 1000, 1000), room('B', 1000, 0, 1000, 1000)), openWalls: [['A', 'B']] };
    const next = removeRoom(plan, 'A');
    expect(next.rooms.map((r) => r.id)).toEqual(['B']);
    expect(next.openWalls).toEqual([]);
  });
});

describe('방 수정 시 창·가구 따라가기', () => {
  it('방을 옮기면 그 방 창과 가구가 함께 이동', () => {
    const p: Plan = {
      ...planWith(room('A', 0, 0, 3000, 3000)),
      openings: [{ id: 'o', kind: 'window', subtype: 'slide-window', axis: 'h', line: 0, offset: 1500, width: 1200, height: 1200, sill: 900 }],
      furniture: [{ id: 'f', kind: 'bed-single', x: 1500, y: 1500, rotation: 0 }],
    };
    const res = updateRoom(p, 'A', { x: 1000 });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.plan.openings[0]).toMatchObject({ line: 0, offset: 2500 });
    expect(res.plan.furniture[0]).toMatchObject({ x: 2500 });
  });

  it('방을 지우면 그 방 외벽의 창도 지워진다', () => {
    const p: Plan = {
      ...planWith(room('A', 0, 0, 3000, 3000)),
      openings: [{ id: 'o', kind: 'window', subtype: 'slide-window', axis: 'h', line: 0, offset: 1500, width: 1200, height: 1200, sill: 900 }],
    };
    expect(removeRoom(p, 'A').openings).toEqual([]);
  });
});
