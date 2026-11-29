import type { Exterior, Plan, Room } from '../domain/types';
import { DEFAULT_SETTINGS } from '../domain/defaults';
import { autoFinish } from '../domain/autoFinish';
import { newId } from '../domain/ids';

export type Series = '체류형 쉼터' | '모듈러' | '전원주택';
export const SERIES: readonly Series[] = ['모듈러', '전원주택', '체류형 쉼터'];

export interface Template {
  id: string;
  series: Series;
  modelName: string;
  summary: string;
  /** 실제 제품 사진이 있으면 경로 (없으면 평면 썸네일) */
  imageUrl?: string;
  tags: string[];
  /** 매번 새 id 로 만든 평면 */
  createPlan: () => Plan;
}

type R = [type: Room['type'], name: string, x: number, y: number, w: number, h: number];

function make(name: string, rooms: R[], exterior: Exterior): () => Plan {
  return () =>
    autoFinish({
      id: newId('plan'),
      name,
      settings: { ...DEFAULT_SETTINGS },
      rooms: rooms.map(([type, n, x, y, w, h], i) => ({ id: `r${i + 1}`, type, name: n, x, y, w, h })),
      openings: [],
      furniture: [],
      openWalls: [],
      exterior: structuredClone(exterior),
    });
}

const EXT = {
  metalGray: { wallMaterial: 'metal', wallColor: '#E8E6E1', roof: { type: 'gable', color: '#3A3F45', pitch: 20, overhang: 400 } },
  woodShed: { wallMaterial: 'wood', wallColor: '#D8CFC2', roof: { type: 'shed', color: '#2E4A62', pitch: 8, overhang: 450 } },
  ceramicWhite: { wallMaterial: 'ceramic', wallColor: '#FFFFFF', roof: { type: 'gable', color: '#1F2328', pitch: 25, overhang: 500 } },
  brick: { wallMaterial: 'brick', wallColor: '#C47A54', roof: { type: 'gable', color: '#3A3F45', pitch: 28, overhang: 500 } },
  stuccoFlat: { wallMaterial: 'stucco', wallColor: '#E8E6E1', roof: { type: 'flat', color: '#6B7078', pitch: 0, overhang: 200 } },
  darkMetal: { wallMaterial: 'metal', wallColor: '#2F3A45', roof: { type: 'shed', color: '#1F2328', pitch: 8, overhang: 400 } },
} satisfies Record<string, Exterior>;

export const TEMPLATES: readonly Template[] = [
  {
    id: 'shelter-s',
    series: '체류형 쉼터',
    modelName: '쉼터 S',
    summary: '원룸형 · 욕실 · 데크',
    tags: ['원룸', '소형'],
    createPlan: make('쉼터 S', [
      ['living', '거실', 0, 0, 3600, 3300],
      ['kitchen', '주방', 3600, 0, 2400, 1800],
      ['bath', '욕실', 3600, 1800, 2400, 1500],
      ['deck', '데크', 0, 3300, 3600, 1800],
    ], EXT.woodShed),
  },
  {
    id: 'shelter-m',
    series: '체류형 쉼터',
    modelName: '쉼터 M',
    summary: '1룸 · 욕실 · 데크',
    tags: ['1룸'],
    createPlan: make('쉼터 M', [
      ['living', '거실', 0, 0, 3600, 4500],
      ['kitchen', '주방', 3600, 0, 1800, 2400],
      ['bath', '욕실', 5400, 0, 1800, 2400],
      ['bedroom', '침실', 3600, 2400, 3600, 2100],
      ['deck', '데크', 0, 4500, 3600, 1800],
    ], EXT.darkMetal),
  },
  {
    id: 'modular-12',
    series: '모듈러',
    modelName: '모듈러 12',
    summary: '1룸 · 거실 · 주방 · 데크',
    tags: ['1룸'],
    createPlan: make('모듈러 12 · 1룸', [
      ['entry', '현관', 0, 0, 1800, 2100],
      ['bath', '욕실', 1800, 0, 2100, 2100],
      ['kitchen', '주방', 3900, 0, 3300, 2100],
      ['living', '거실', 0, 2100, 4200, 3600],
      ['bedroom', '침실', 4200, 2100, 3000, 3600],
      ['deck', '데크', 0, 5700, 4200, 1500],
    ], EXT.metalGray),
  },
  {
    id: 'modular-20',
    series: '모듈러',
    modelName: '모듈러 20',
    summary: '2룸 · 다용도실 · 데크',
    tags: ['2룸'],
    createPlan: make('모듈러 20 · 2룸', [
      ['bedroom', '안방', 0, 0, 3300, 3300],
      ['entry', '현관', 3300, 0, 1800, 3300],
      ['bath', '욕실', 5100, 0, 1800, 2100],
      ['utility', '다용도실', 5100, 2100, 1800, 1200],
      ['bedroom', '침실2', 6900, 0, 2100, 3300],
      ['living', '거실', 0, 3300, 5100, 3900],
      ['kitchen', '주방', 5100, 3300, 3900, 3900],
      ['deck', '데크', 0, 7200, 5100, 1800],
    ], EXT.ceramicWhite),
  },
  {
    id: 'country-23',
    series: '전원주택',
    modelName: '전원주택 23',
    summary: '2룸 · 복도형 · 다용도실',
    tags: ['2룸'],
    createPlan: make('전원주택 23 · 2룸', [
      ['bedroom', '안방', 0, 0, 3600, 3300],
      ['bath', '욕실', 3600, 0, 2100, 2100],
      ['utility', '다용도실', 3600, 2100, 2100, 1200],
      ['bedroom', '침실2', 5700, 0, 3300, 3300],
      ['entry', '현관·복도', 0, 3300, 9000, 1200],
      ['living', '거실', 0, 4500, 5400, 3900],
      ['kitchen', '주방', 5400, 4500, 3600, 3900],
      ['deck', '데크', 0, 8400, 5400, 1800],
    ], EXT.stuccoFlat),
  },
  {
    id: 'country-30',
    series: '전원주택',
    modelName: '전원주택 30',
    summary: '3룸 · 드레스룸 · 복도형',
    tags: ['3룸'],
    createPlan: make('전원주택 30 · 3룸', [
      ['bedroom', '안방', 0, 0, 3600, 3300],
      ['bath', '욕실', 3600, 0, 2100, 2100],
      ['dress', '드레스룸', 3600, 2100, 2100, 1200],
      ['bedroom', '침실2', 5700, 0, 3000, 3300],
      ['bedroom', '침실3', 8700, 0, 3000, 3300],
      ['entry', '현관·복도', 0, 3300, 11700, 1200],
      ['living', '거실', 0, 4500, 6300, 4200],
      ['kitchen', '주방', 6300, 4500, 5400, 4200],
      ['deck', '데크', 0, 8700, 6300, 2100],
    ], EXT.brick),
  },
];

export function findTemplate(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

/** 이름·시리즈·태그 검색 (공백으로 나눈 단어 모두 포함) */
export function searchTemplates(query: string, series: Series | '전체' = '전체'): Template[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return TEMPLATES.filter((t) => {
    if (series !== '전체' && t.series !== series) return false;
    const hay = [t.modelName, t.series, t.summary, ...t.tags].join(' ').toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}
