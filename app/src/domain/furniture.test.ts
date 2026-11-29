import { describe, expect, it } from 'vitest';
import { footprint, footprintSize, furnishRoom, makeFurniture, normalizeRotation } from './furniture';
import { rectsOverlap } from './geometry';
import type { Room } from './types';

describe('가구', () => {
  it('회전하면 가로·세로가 바뀐다', () => {
    expect(footprintSize({ kind: 'bed-queen', rotation: 0 })).toEqual([1500, 2000]);
    expect(footprintSize({ kind: 'bed-queen', rotation: 90 })).toEqual([2000, 1500]);
    expect(footprintSize({ kind: 'bed-queen', rotation: -90 })).toEqual([2000, 1500]);
  });

  it('회전 정규화', () => {
    expect(normalizeRotation(-90)).toBe(270);
    expect(normalizeRotation(450)).toBe(90);
    expect(normalizeRotation(44)).toBe(0);
  });

  it('생성 위치는 50mm 스냅', () => {
    expect(makeFurniture('sofa-3', 1013, 2074, 0, 'f')).toMatchObject({ x: 1000, y: 2050 });
  });

  it('침실 기본 세트: 방 안에 겹치지 않게', () => {
    const room: Room = { id: 'r', type: 'bedroom', name: '침실', x: 0, y: 0, w: 3600, h: 3600 };
    const set = furnishRoom(room);
    expect(set.map((f) => f.kind)).toEqual(['bed-queen', 'wardrobe']);
    for (const f of set) {
      const r = footprint(f);
      expect(r.x).toBeGreaterThanOrEqual(room.x);
      expect(r.y).toBeGreaterThanOrEqual(room.y);
      expect(r.x + r.w).toBeLessThanOrEqual(room.x + room.w);
      expect(r.y + r.h).toBeLessThanOrEqual(room.y + room.h);
    }
    expect(rectsOverlap(footprint(set[0]), footprint(set[1]))).toBe(false);
  });

  it('작은 방에는 안 들어가는 가구를 건너뛴다', () => {
    const room: Room = { id: 'r', type: 'bedroom', name: '침실', x: 0, y: 0, w: 1500, h: 1500 };
    expect(furnishRoom(room)).toEqual([]);
  });
});
