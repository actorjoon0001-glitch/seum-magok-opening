import { describe, expect, it } from 'vitest';
import { makeCollider } from './collision';
import { buildWalls } from '../domain/walls';
import { emptyPlan } from '../domain/defaults';
import type { Plan } from '../domain/types';

const plan: Plan = {
  ...emptyPlan(),
  rooms: [
    { id: 'A', type: 'living', name: 'A', x: 0, y: 0, w: 4000, h: 4000 },
    { id: 'B', type: 'bedroom', name: 'B', x: 4000, y: 0, w: 3000, h: 4000 },
  ],
  openings: [{ id: 'd', kind: 'door', subtype: 'swing-door', axis: 'v', line: 4000, offset: 2000, width: 900, height: 2100, sill: 0 }],
};

describe('걷기 충돌', () => {
  const blocked = makeCollider(buildWalls(plan), plan.openings);
  it('방 한가운데는 통과', () => {
    expect(blocked(2000, 2000)).toBe(false);
  });
  it('벽 위는 막힘', () => {
    expect(blocked(4000, 500)).toBe(true);
    expect(blocked(2000, 50)).toBe(true);
  });
  it('문 자리는 통과', () => {
    expect(blocked(4000, 2000)).toBe(false);
  });
});
