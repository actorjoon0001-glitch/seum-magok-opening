import type { Plan } from './types';
import { buildWalls } from './walls';
import { hostWall } from './openings';

/** 붙을 벽이 사라진 창·문 제거 */
export function pruneOpenings(plan: Plan): Plan {
  if (plan.openings.length === 0) return plan;
  const walls = buildWalls(plan);
  const kept = plan.openings.filter((o) => hostWall(walls, o));
  return kept.length === plan.openings.length ? plan : { ...plan, openings: kept };
}
