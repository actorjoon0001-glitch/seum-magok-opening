/**
 * 도메인 모델. 모든 길이 단위는 mm, 좌표계는 화면 기준(x→오른쪽, y→아래 = 남쪽).
 * 방 사각형(x, y, w, h)은 "벽 중심선" 기준이다. 면적 계산도 벽 중심선 기준(건축법 바닥면적 방식).
 */

export type Id = string;

export type RoomType =
  | 'living'
  | 'kitchen'
  | 'bedroom'
  | 'bath'
  | 'entry'
  | 'dress'
  | 'utility'
  | 'storage'
  | 'deck';

export interface Room {
  id: Id;
  type: RoomType;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export type OpeningKind = 'window' | 'door';

export interface Opening {
  id: Id;
  kind: OpeningKind;
  /** 카탈로그 종류 (예: 'slide-window', 'swing-door') */
  subtype: string;
  /** 붙어 있는 벽의 방향: h = 가로벽(y 고정), v = 세로벽(x 고정) */
  axis: 'h' | 'v';
  /** 벽 중심선 좌표 (axis=h 이면 y, v 이면 x) */
  line: number;
  /** 벽을 따라 잰 개구부 중심 위치 (axis=h 이면 x, v 이면 y) */
  offset: number;
  width: number;
  height: number;
  /** 창대 높이 (문은 0) */
  sill: number;
  /** 여닫이: 경첩 쪽 (벽 시작점/끝점) */
  hinge?: 'start' | 'end';
  /** 여닫이: 열리는 방향 (벽에 수직인 축의 -/+ 쪽) */
  swing?: 1 | -1;
}

export interface Furniture {
  id: Id;
  kind: string;
  /** 중심 좌표 mm */
  x: number;
  y: number;
  /** 도 단위, 90 단위 회전 */
  rotation: number;
}

export type WallMaterial = 'metal' | 'brick' | 'ceramic' | 'wood' | 'stucco';
export type RoofType = 'flat' | 'gable' | 'shed';

export interface Exterior {
  wallMaterial: WallMaterial;
  wallColor: string;
  roof: {
    type: RoofType;
    color: string;
    /** 경사 (도) */
    pitch: number;
    /** 처마 길이 mm */
    overhang: number;
  };
}

export interface PlanSettings {
  extWall: number;
  intWall: number;
  wallHeight: number;
  grid: number;
}

/** 열려 있는(벽 없는) 방 경계: 두 방 id 쌍 */
export type OpenWall = [Id, Id];

export interface Plan {
  id: Id;
  name: string;
  settings: PlanSettings;
  rooms: Room[];
  openings: Opening[];
  furniture: Furniture[];
  openWalls: OpenWall[];
  exterior: Exterior;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
