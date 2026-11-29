import type { Plan, Room } from './types';

/** 1평 = 400/121 ㎡ (≈3.3058㎡) */
export const M2_PER_PYEONG = 400 / 121;

export function mm2ToM2(mm2: number): number {
  return mm2 / 1_000_000;
}

export function m2ToPyeong(m2: number): number {
  return m2 / M2_PER_PYEONG;
}

export function roomAreaM2(room: Room): number {
  return mm2ToM2(room.w * room.h);
}

/** 바닥면적에서 빠지는 외부 공간 */
export function isOutdoor(room: Room): boolean {
  return room.type === 'deck';
}

export interface AreaSummary {
  /** 실내 바닥면적 ㎡ (벽 중심선 기준) */
  floorM2: number;
  floorPyeong: number;
  /** 데크 등 외부 공간 ㎡ */
  outdoorM2: number;
}

/**
 * 방이 서로 겹치지 않는다는 전제의 단순 합.
 * (겹침 방지는 편집 단계에서 검증)
 */
export function summarizeArea(plan: Pick<Plan, 'rooms'>): AreaSummary {
  let floor = 0;
  let outdoor = 0;
  for (const r of plan.rooms) {
    if (isOutdoor(r)) outdoor += roomAreaM2(r);
    else floor += roomAreaM2(r);
  }
  return { floorM2: floor, floorPyeong: m2ToPyeong(floor), outdoorM2: outdoor };
}

/** 표시용: 소수 둘째 자리 ㎡, 첫째 자리 평 */
export function formatM2(m2: number): string {
  return `${m2.toFixed(2)}㎡`;
}

export function formatPyeong(py: number): string {
  return `${py.toFixed(1)}평`;
}
