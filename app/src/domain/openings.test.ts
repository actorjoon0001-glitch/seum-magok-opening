import { describe, expect, it } from 'vitest';
import { addOpening, checkOpening, fitOffset, makeOpening, nearestWall, updateOpening } from './openings';
import { carryFurniture, carryOpenings } from './attachments';
import { buildWalls } from './walls';
import { emptyPlan } from './defaults';
import type { Opening, Plan } from './types';

const base: Plan = {
  ...emptyPlan(),
  rooms: [
    { id: 'A', type: 'living', name: 'A', x: 0, y: 0, w: 4000, h: 3000 },
    { id: 'B', type: 'bedroom', name: 'B', x: 4000, y: 0, w: 3000, h: 3000 },
  ],
};
const walls = buildWalls(base);
const top = walls.find((w) => w.axis === 'h' && w.line === 0)!;

describe('창·문 배치', () => {
  it('가까운 벽을 찾는다 (열린 벽 제외)', () => {
    const hit = nearestWall(walls, 1000, 120, 300)!;
    expect(hit.wall.id).toBe(top.id);
    expect(hit.offset).toBe(1000);
    expect(nearestWall(walls, 1000, 1500, 300)).toBeNull();
  });

  it('fitOffset: 50mm 스냅 + 벽 안으로 보정', () => {
    expect(fitOffset(top, 1033, 1500)).toBe(1050);
    expect(fitOffset(top, 0, 1500)).toBe(800);
    expect(fitOffset({ ...top, start: 0, end: 500 }, 200, 1500)).toBeNull();
  });

  it('makeOpening: 카탈로그 기본값, 여닫이문은 실내 쪽으로 열림', () => {
    const d = makeOpening('swing-door', top, 1000, 'd1');
    expect(d).toMatchObject({ kind: 'door', width: 900, height: 2100, axis: 'h', line: 0, swing: 1 });
  });

  it('겹치거나 벽 밖이면 거부', () => {
    const w1 = makeOpening('slide-window', top, 1000, 'w1');
    const res = addOpening(base, w1);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(addOpening(res.plan, makeOpening('slide-window', top, 2000, 'w2')).ok).toBe(false);
    expect(addOpening(res.plan, makeOpening('slide-window', top, 2600, 'w3')).ok).toBe(true);
    const off: Opening = { ...w1, id: 'x', line: 1500 };
    expect(checkOpening(res.plan, off).ok).toBe(false);
  });

  it('창대+높이가 벽 높이를 넘으면 거부', () => {
    const w = makeOpening('slide-window', top, 1000, 'w1');
    const res = addOpening(base, w);
    if (!res.ok) throw new Error();
    expect(updateOpening(res.plan, 'w1', { sill: 1500 }).ok).toBe(false);
  });
});

describe('붙어 다니기', () => {
  const room = { x: 0, y: 0, w: 4000, h: 3000 };
  const o: Opening = { id: 'o', kind: 'window', subtype: 'slide-window', axis: 'h', line: 0, offset: 1000, width: 1500, height: 1200, sill: 900 };
  const other: Opening = { ...o, id: 'p', line: 5000 };

  it('이동하면 창도 같이 이동, 다른 창은 그대로', () => {
    const [a, b] = carryOpenings([o, other], room, { ...room, x: 1000, y: 500 });
    expect(a).toMatchObject({ line: 500, offset: 2000 });
    expect(b).toEqual(other);
  });

  it('크기 조절: 움직인 변을 따라가고 길이 안으로 보정', () => {
    const [a] = carryOpenings([o], room, { x: 0, y: -600, w: 1600, h: 3600 });
    expect(a.line).toBe(-600);
    expect(a.offset).toBe(850);
  });

  it('가구는 이동 때만 따라간다', () => {
    const f = { id: 'f', kind: 'bed', x: 1000, y: 1000, rotation: 0 };
    expect(carryFurniture([f], room, { ...room, x: 500 })[0].x).toBe(1500);
    expect(carryFurniture([f], room, { ...room, w: 5000 })[0].x).toBe(1000);
  });
});
