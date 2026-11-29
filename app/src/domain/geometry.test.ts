import { describe, expect, it } from 'vitest';
import { boundsOf, normalizeRect, rectContainsPoint, rectFromPoints, rectsOverlap, snap } from './geometry';

describe('snap', () => {
  it('격자 단위로 반올림한다', () => {
    expect(snap(149, 100)).toBe(100);
    expect(snap(150, 100)).toBe(200);
    expect(snap(-49, 100)).toBe(-0);
    expect(snap(1234, 50)).toBe(1250);
  });
  it('격자가 0 이하면 그대로', () => {
    expect(snap(123, 0)).toBe(123);
  });
});

describe('normalizeRect / rectFromPoints', () => {
  it('음수 크기를 양수로 바꾼다', () => {
    expect(normalizeRect({ x: 1000, y: 1000, w: -400, h: -200 })).toEqual({ x: 600, y: 800, w: 400, h: 200 });
  });
  it('드래그 방향과 무관하게 같은 사각형', () => {
    expect(rectFromPoints(0, 0, 300, 200)).toEqual(rectFromPoints(300, 200, 0, 0));
  });
});

describe('rectsOverlap', () => {
  const a = { x: 0, y: 0, w: 1000, h: 1000 };
  it('내부가 겹치면 true', () => {
    expect(rectsOverlap(a, { x: 500, y: 500, w: 1000, h: 1000 })).toBe(true);
  });
  it('변만 맞닿으면 false', () => {
    expect(rectsOverlap(a, { x: 1000, y: 0, w: 1000, h: 1000 })).toBe(false);
  });
  it('떨어져 있으면 false', () => {
    expect(rectsOverlap(a, { x: 2000, y: 2000, w: 10, h: 10 })).toBe(false);
  });
});

describe('rectContainsPoint / boundsOf', () => {
  it('경계 포함', () => {
    expect(rectContainsPoint({ x: 0, y: 0, w: 10, h: 10 }, 10, 10)).toBe(true);
    expect(rectContainsPoint({ x: 0, y: 0, w: 10, h: 10 }, 11, 5)).toBe(false);
  });
  it('전체 경계', () => {
    expect(boundsOf([])).toBeNull();
    expect(
      boundsOf([
        { x: 0, y: 0, w: 100, h: 100 },
        { x: 300, y: -50, w: 100, h: 100 },
      ]),
    ).toEqual({ x: 0, y: -50, w: 400, h: 150 });
  });
});
