import type { Rect } from '../domain/types';

/**
 * 2D 뷰포트: 화면(px) ↔ 도면(mm) 변환.
 * screen = (world - origin) * scale
 */
export interface Viewport {
  /** 화면 왼쪽 위에 해당하는 도면 좌표 mm */
  originX: number;
  originY: number;
  /** px / mm */
  scale: number;
}

export const MIN_SCALE = 0.01;
export const MAX_SCALE = 1;

export function clampScale(s: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));
}

export function screenToWorld(v: Viewport, sx: number, sy: number): [number, number] {
  return [v.originX + sx / v.scale, v.originY + sy / v.scale];
}

export function worldToScreen(v: Viewport, wx: number, wy: number): [number, number] {
  return [(wx - v.originX) * v.scale, (wy - v.originY) * v.scale];
}

/** 화면 점(sx, sy)을 고정한 채 배율 변경 */
export function zoomAt(v: Viewport, sx: number, sy: number, factor: number): Viewport {
  const scale = clampScale(v.scale * factor);
  const [wx, wy] = screenToWorld(v, sx, sy);
  return { scale, originX: wx - sx / scale, originY: wy - sy / scale };
}

/** 화면 px 만큼 이동 */
export function panBy(v: Viewport, dxPx: number, dyPx: number): Viewport {
  return { ...v, originX: v.originX - dxPx / v.scale, originY: v.originY - dyPx / v.scale };
}

/** 도면 영역이 화면(width×height)에 여백(px)을 두고 가운데 맞게 */
export function fitRect(rect: Rect, width: number, height: number, padding = 48): Viewport {
  const availW = Math.max(1, width - padding * 2);
  const availH = Math.max(1, height - padding * 2);
  const w = Math.max(rect.w, 1000);
  const h = Math.max(rect.h, 1000);
  const scale = clampScale(Math.min(availW / w, availH / h));
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  return { scale, originX: cx - width / 2 / scale, originY: cy - height / 2 / scale };
}
