import { describe, expect, it } from 'vitest';
import { formatMm, planDimensions } from './dimensions';
import type { Room } from './types';

const r = (id: string, x: number, y: number, w: number, h: number, type: Room['type'] = 'bedroom'): Room => ({ id, type, name: id, x, y, w, h });

describe('planDimensions', () => {
  it('데크는 빼고 외곽과 분할 좌표', () => {
    const d = planDimensions([r('a', 0, 0, 3000, 3000), r('b', 3000, 0, 2400, 4000), r('d', 0, -1800, 5400, 1800, 'deck')])!;
    expect(d.bounds).toEqual({ x: 0, y: 0, w: 5400, h: 4000 });
    expect(d.xs).toEqual([0, 3000, 5400]);
    expect(d.ys).toEqual([0, 3000, 4000]);
  });
  it('빈 평면은 null', () => {
    expect(planDimensions([])).toBeNull();
  });
  it('천 단위 쉼표', () => {
    expect(formatMm(12345)).toBe('12,345');
  });
});
