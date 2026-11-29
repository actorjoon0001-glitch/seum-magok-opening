import { describe, expect, it } from 'vitest';
import { buildWalls, projectToWall, setWallOpen, wallRect } from './walls';
import { emptyPlan } from './defaults';
import type { Plan, Room } from './types';

const room = (id: string, x: number, y: number, w: number, h: number, type: Room['type'] = 'bedroom'): Room => ({
  id, type, name: id, x, y, w, h,
});
const plan = (rooms: Room[], openWalls: Plan['openWalls'] = []): Plan => ({ ...emptyPlan(), rooms, openWalls });

describe('buildWalls', () => {
  it('방 하나면 외벽 4개, 바깥 방향이 방 반대쪽', () => {
    const walls = buildWalls(plan([room('A', 0, 0, 3000, 2000)]));
    expect(walls).toHaveLength(4);
    expect(walls.every((w) => w.kind === 'exterior' && w.thickness === 200)).toBe(true);
    const top = walls.find((w) => w.axis === 'h' && w.line === 0)!;
    expect(top.outside).toBe(-1);
    const right = walls.find((w) => w.axis === 'v' && w.line === 3000)!;
    expect(right.outside).toBe(1);
  });

  it('맞닿은 두 방 사이는 내벽 하나, 바깥 벽은 이어져 합쳐진다', () => {
    const walls = buildWalls(plan([room('A', 0, 0, 3000, 3000), room('B', 3000, 0, 2000, 3000)]));
    const interior = walls.filter((w) => w.kind === 'interior');
    expect(interior).toHaveLength(1);
    expect(interior[0]).toMatchObject({ axis: 'v', line: 3000, start: 0, end: 3000, thickness: 120 });
    expect(interior[0].pairs).toEqual([['A', 'B']]);
    const top = walls.filter((w) => w.axis === 'h' && w.line === 0);
    expect(top).toHaveLength(1);
    expect(top[0]).toMatchObject({ start: 0, end: 5000 });
  });

  it('일부만 맞닿으면 나머지는 외벽', () => {
    const walls = buildWalls(plan([room('A', 0, 0, 3000, 3000), room('B', 3000, 1000, 2000, 1000)]));
    const line3000 = walls.filter((w) => w.axis === 'v' && w.line === 3000).sort((a, b) => a.start - b.start);
    expect(line3000.map((w) => [w.kind, w.start, w.end])).toEqual([
      ['exterior', 0, 1000],
      ['interior', 1000, 2000],
      ['exterior', 2000, 3000],
    ]);
  });

  it('열린 벽은 open, 두께 0', () => {
    const walls = buildWalls(plan([room('A', 0, 0, 3000, 3000), room('B', 3000, 0, 2000, 3000)], [['B', 'A']]));
    const w = walls.find((x) => x.axis === 'v' && x.line === 3000)!;
    expect(w.kind).toBe('open');
    expect(w.thickness).toBe(0);
  });

  it('데크와 맞닿은 면은 외벽(바깥=데크 쪽), 데크 다른 면은 벽 없음', () => {
    const walls = buildWalls(plan([room('A', 0, 0, 3000, 3000), room('D', 0, 3000, 3000, 1500, 'deck')]));
    expect(walls).toHaveLength(4);
    const bottom = walls.find((w) => w.axis === 'h' && w.line === 3000)!;
    expect(bottom).toMatchObject({ kind: 'exterior', outside: 1 });
  });
});

describe('setWallOpen', () => {
  it('열고 닫기', () => {
    const p = plan([room('A', 0, 0, 3000, 3000), room('B', 3000, 0, 2000, 3000)]);
    const wall = buildWalls(p).find((w) => w.kind === 'interior')!;
    const opened = setWallOpen(p, wall, true);
    expect(opened.openWalls).toEqual([['A', 'B']]);
    expect(setWallOpen(opened, wall, false).openWalls).toEqual([]);
  });
});

describe('wallRect / projectToWall', () => {
  const [w] = buildWalls(plan([room('A', 0, 0, 3000, 2000)])).filter((x) => x.axis === 'h' && x.line === 0);
  it('두께 포함 사각형, 양끝 연장', () => {
    expect(wallRect(w)).toEqual({ x: -100, y: -100, w: 3200, h: 200 });
  });
  it('투영', () => {
    expect(projectToWall(w, 1200, 150)).toEqual({ dist: 150, offset: 1200 });
    expect(projectToWall(w, -400, 0).offset).toBe(0);
  });
});
