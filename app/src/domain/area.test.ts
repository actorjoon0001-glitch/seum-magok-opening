import { describe, expect, it } from 'vitest';
import { M2_PER_PYEONG, formatPyeong, m2ToPyeong, summarizeArea } from './area';
import type { Room } from './types';

const room = (type: Room['type'], w: number, h: number): Room => ({ id: type, type, name: type, x: 0, y: 0, w, h });

describe('면적 계산', () => {
  it('1평은 약 3.3058㎡', () => {
    expect(M2_PER_PYEONG).toBeCloseTo(3.3058, 4);
    expect(m2ToPyeong(M2_PER_PYEONG * 10)).toBeCloseTo(10, 10);
  });

  it('실내 면적과 데크를 나눠 합산한다', () => {
    const s = summarizeArea({
      rooms: [room('living', 6000, 4000), room('bedroom', 3000, 3000), room('deck', 3000, 2000)],
    });
    expect(s.floorM2).toBeCloseTo(33, 6);
    expect(s.outdoorM2).toBeCloseTo(6, 6);
    expect(s.floorPyeong).toBeCloseTo(33 / M2_PER_PYEONG, 6);
  });

  it('빈 평면은 0', () => {
    expect(summarizeArea({ rooms: [] })).toEqual({ floorM2: 0, floorPyeong: 0, outdoorM2: 0 });
  });

  it('평 표시', () => {
    expect(formatPyeong(19.96)).toBe('20.0평');
  });
});
