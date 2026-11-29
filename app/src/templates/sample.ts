import type { Plan } from '../domain/types';
import { DEFAULT_EXTERIOR, DEFAULT_SETTINGS } from '../domain/defaults';

/** 1단계 확인용 기본 평면 (모듈러 2룸, 약 20평) */
export function samplePlan(): Plan {
  return {
    id: 'sample-modular-20',
    name: '모듈러 20 · 2룸',
    settings: { ...DEFAULT_SETTINGS },
    rooms: [
      { id: 'r-living', type: 'living', name: '거실', x: 0, y: 0, w: 4800, h: 4200 },
      { id: 'r-kitchen', type: 'kitchen', name: '주방', x: 4800, y: 0, w: 3000, h: 4200 },
      { id: 'r-bed1', type: 'bedroom', name: '안방', x: 0, y: 4200, w: 3900, h: 3600 },
      { id: 'r-dress', type: 'dress', name: '드레스룸', x: 3900, y: 4200, w: 1800, h: 1800 },
      { id: 'r-bath', type: 'bath', name: '욕실', x: 3900, y: 6000, w: 1800, h: 1800 },
      { id: 'r-bed2', type: 'bedroom', name: '침실2', x: 5700, y: 4200, w: 2100, h: 3600 },
      { id: 'r-entry', type: 'entry', name: '현관', x: 7800, y: 2400, w: 1500, h: 1800 },
      { id: 'r-deck', type: 'deck', name: '데크', x: 0, y: -1800, w: 7800, h: 1800 },
    ],
    openings: [],
    furniture: [],
    openWalls: [['r-living', 'r-kitchen']],
    exterior: structuredClone(DEFAULT_EXTERIOR),
  };
}
