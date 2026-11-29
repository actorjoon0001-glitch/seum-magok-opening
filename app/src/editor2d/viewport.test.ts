import { describe, expect, it } from 'vitest';
import { fitRect, panBy, screenToWorld, worldToScreen, zoomAt, MAX_SCALE } from './viewport';

const v = { originX: -1000, originY: -500, scale: 0.1 };

describe('viewport', () => {
  it('화면↔도면 변환은 서로 역함수', () => {
    const [wx, wy] = screenToWorld(v, 250, 130);
    const [sx, sy] = worldToScreen(v, wx, wy);
    expect(sx).toBeCloseTo(250);
    expect(sy).toBeCloseTo(130);
  });

  it('zoomAt은 커서 아래 도면 점을 고정한다', () => {
    const before = screenToWorld(v, 300, 200);
    const z = zoomAt(v, 300, 200, 1.5);
    const after = screenToWorld(z, 300, 200);
    expect(z.scale).toBeCloseTo(0.15);
    expect(after[0]).toBeCloseTo(before[0]);
    expect(after[1]).toBeCloseTo(before[1]);
  });

  it('배율은 최대값을 넘지 않는다', () => {
    expect(zoomAt(v, 0, 0, 1000).scale).toBe(MAX_SCALE);
  });

  it('panBy는 화면 px 만큼 이동', () => {
    const p = panBy(v, 100, -50);
    expect(p.originX).toBeCloseTo(-2000);
    expect(p.originY).toBeCloseTo(0);
  });

  it('fitRect는 도면 중심을 화면 중심에 둔다', () => {
    const f = fitRect({ x: 0, y: 0, w: 10000, h: 5000 }, 800, 600, 0);
    expect(f.scale).toBeCloseTo(0.08);
    const [sx, sy] = worldToScreen(f, 5000, 2500);
    expect(sx).toBeCloseTo(400);
    expect(sy).toBeCloseTo(300);
  });
});
