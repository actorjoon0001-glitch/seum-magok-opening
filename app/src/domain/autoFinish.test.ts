import { describe, expect, it } from 'vitest';
import { autoFinish } from './autoFinish';
import { checkOpening } from './openings';
import { emptyPlan } from './defaults';
import type { Plan } from './types';

const plan: Plan = {
  ...emptyPlan(),
  rooms: [
    { id: 'L', type: 'living', name: '거실', x: 0, y: 0, w: 4800, h: 4200 },
    { id: 'K', type: 'kitchen', name: '주방', x: 4800, y: 0, w: 3000, h: 4200 },
    { id: 'B', type: 'bedroom', name: '침실', x: 0, y: 4200, w: 3600, h: 3300 },
    { id: 'T', type: 'bath', name: '욕실', x: 3600, y: 4200, w: 2100, h: 2100 },
    { id: 'E', type: 'entry', name: '현관', x: 5700, y: 4200, w: 2100, h: 1800 },
    { id: 'D', type: 'deck', name: '데크', x: 0, y: -1800, w: 4800, h: 1800 },
  ],
};

describe('autoFinish', () => {
  const out = autoFinish(plan);
  it('거실·주방 사이를 연다', () => {
    expect(out.openWalls).toContainEqual(['K', 'L']);
  });
  it('현관문 1개, 침실·욕실 문', () => {
    expect(out.openings.filter((o) => o.subtype === 'entrance-door')).toHaveLength(1);
    expect(out.openings.filter((o) => o.subtype === 'swing-door').length).toBeGreaterThanOrEqual(2);
  });
  it('데크 쪽 거실 벽은 통창, 욕실은 고창', () => {
    expect(out.openings.some((o) => o.subtype === 'full-window' && o.axis === 'h' && o.line === 0)).toBe(true);
    expect(out.openings.some((o) => o.subtype === 'high-window')).toBe(true);
  });
  it('만든 창·문은 모두 유효', () => {
    for (const o of out.openings) expect(checkOpening(out, o).ok).toBe(true);
  });
  it('가구도 채운다 (옵션으로 끌 수 있음)', () => {
    expect(out.furniture.length).toBeGreaterThan(3);
    expect(autoFinish(plan, { furniture: false }).furniture).toEqual([]);
  });
});
