import type { Exterior, Plan, PlanSettings } from './types';
import { newId } from './ids';

export const DEFAULT_SETTINGS: PlanSettings = {
  extWall: 200,
  intWall: 120,
  wallHeight: 2400,
  grid: 100,
};

export const DEFAULT_EXTERIOR: Exterior = {
  wallMaterial: 'metal',
  wallColor: '#E8E6E1',
  roof: { type: 'gable', color: '#3A3F45', pitch: 20, overhang: 400 },
};

export function emptyPlan(name = '새 평면'): Plan {
  return {
    id: newId('plan'),
    name,
    settings: { ...DEFAULT_SETTINGS },
    rooms: [],
    openings: [],
    furniture: [],
    openWalls: [],
    exterior: structuredClone(DEFAULT_EXTERIOR),
  };
}
