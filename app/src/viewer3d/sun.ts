/** 태양 위치 (간이 천문 공식). 결과는 도 단위 */
export interface SunPosition {
  /** 고도: 지평선 0°, 천정 90° */
  elevation: number;
  /** 방위각: 북 0°, 동 90°, 남 180°, 서 270° */
  azimuth: number;
}

export const KOREA_LATITUDE = 36.5;

export const SEASON_DAYS = { spring: 80, summer: 172, autumn: 266, winter: 355 } as const;
export type Season = keyof typeof SEASON_DAYS;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export function sunPosition(hour: number, dayOfYear: number, latitude = KOREA_LATITUDE): SunPosition {
  const decl = rad(23.44 * Math.sin((2 * Math.PI * (284 + dayOfYear)) / 365));
  const h = rad(15 * (hour - 12));
  const phi = rad(latitude);
  const sinEl = Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(h);
  const el = Math.asin(Math.max(-1, Math.min(1, sinEl)));
  const cosAz = (Math.sin(decl) - Math.sin(el) * Math.sin(phi)) / (Math.cos(el) * Math.cos(phi));
  let az = deg(Math.acos(Math.max(-1, Math.min(1, cosAz))));
  if (h > 0) az = 360 - az;
  return { elevation: deg(el), azimuth: az };
}

/**
 * 장면 좌표계의 태양 방향 단위벡터. 도면 위쪽(-y)이 북쪽이고,
 * 3D 는 x=동, y=위, z=남(도면 +y)
 */
export function sunDirection({ elevation, azimuth }: SunPosition): [number, number, number] {
  const el = rad(elevation);
  const az = rad(azimuth);
  return [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];
}
