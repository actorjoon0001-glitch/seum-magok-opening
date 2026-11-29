import { describe, expect, it } from 'vitest';
import { SEASON_DAYS, sunDirection, sunPosition } from './sun';

describe('sunPosition', () => {
  it('하지 정오: 남쪽, 고도 ≈ 90 - 위도 + 23.44', () => {
    const s = sunPosition(12, SEASON_DAYS.summer, 36.5);
    expect(s.azimuth).toBeCloseTo(180, 0);
    expect(s.elevation).toBeCloseTo(76.9, 0);
  });
  it('동지 정오는 낮다', () => {
    expect(sunPosition(12, SEASON_DAYS.winter, 36.5).elevation).toBeCloseTo(30.1, 0);
  });
  it('춘분 아침 6시: 동쪽 지평선 근처, 오후는 서쪽', () => {
    const m = sunPosition(6, SEASON_DAYS.spring, 36.5);
    expect(Math.abs(m.elevation)).toBeLessThan(2);
    expect(m.azimuth).toBeGreaterThan(85);
    expect(m.azimuth).toBeLessThan(95);
    expect(sunPosition(16, SEASON_DAYS.spring).azimuth).toBeGreaterThan(180);
  });
});

describe('sunDirection', () => {
  it('정남 고도 45°: z(남) 양수, y 양수, x 0', () => {
    const [x, y, z] = sunDirection({ elevation: 45, azimuth: 180 });
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(Math.SQRT1_2);
    expect(z).toBeCloseTo(Math.SQRT1_2);
  });
  it('동쪽: x 양수', () => {
    expect(sunDirection({ elevation: 0, azimuth: 90 })[0]).toBeCloseTo(1);
  });
});
