import { describe, expect, it } from 'vitest';
import { searchTemplates, TEMPLATES } from './catalog';
import { checkPlacement } from '../domain/rooms';
import { checkOpening } from '../domain/openings';
import { summarizeArea } from '../domain/area';

describe('템플릿', () => {
  for (const t of TEMPLATES) {
    it(`${t.modelName}: 방이 겹치지 않고 창·문이 모두 유효, 현관문 있음`, () => {
      const plan = t.createPlan();
      for (const r of plan.rooms) expect(checkPlacement(plan.rooms, r, r.id).ok).toBe(true);
      for (const o of plan.openings) expect(checkOpening(plan, o).ok).toBe(true);
      expect(plan.openings.some((o) => o.subtype === 'entrance-door')).toBe(true);
      expect(summarizeArea(plan).floorPyeong).toBeGreaterThan(5);
    });
  }

  it('체류형 쉼터는 33㎡ 이하', () => {
    for (const t of TEMPLATES.filter((x) => x.series === '체류형 쉼터')) {
      expect(summarizeArea(t.createPlan()).floorM2).toBeLessThanOrEqual(33);
    }
  });

  it('검색: 시리즈·이름·태그', () => {
    expect(searchTemplates('', '체류형 쉼터').map((t) => t.id)).toEqual(['shelter-s', 'shelter-m']);
    expect(searchTemplates('3룸').map((t) => t.id)).toEqual(['country-30']);
    expect(searchTemplates('모듈러 20').map((t) => t.id)).toEqual(['modular-20']);
    expect(searchTemplates('없는모델')).toEqual([]);
  });

  it('매번 새 평면 id', () => {
    const t = TEMPLATES[0];
    expect(t.createPlan().id).not.toBe(t.createPlan().id);
  });
});
