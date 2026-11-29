import type { RoomType } from '../types';

export type FurnitureSymbol =
  | 'bed' | 'sofa' | 'table' | 'counter' | 'fridge' | 'toilet' | 'basin'
  | 'shower' | 'bathtub' | 'wardrobe' | 'desk' | 'tv' | 'shoes' | 'washer';

export interface FurnitureDef {
  kind: string;
  label: string;
  group: '침실' | '거실' | '주방' | '욕실' | '수납·기타';
  /** 가로(x) × 깊이(y) × 높이 mm, 회전 0° 기준. 깊이 방향 -y 가 "등"(벽에 붙는 쪽) */
  w: number;
  d: number;
  h: number;
  color: string;
  symbol: FurnitureSymbol;
}

export const FURNITURE: readonly FurnitureDef[] = [
  { kind: 'bed-single', label: '싱글 침대', group: '침실', w: 1000, d: 2000, h: 450, color: '#e9e4da', symbol: 'bed' },
  { kind: 'bed-queen', label: '퀸 침대', group: '침실', w: 1500, d: 2000, h: 450, color: '#e9e4da', symbol: 'bed' },
  { kind: 'bed-king', label: '킹 침대', group: '침실', w: 1800, d: 2000, h: 450, color: '#e9e4da', symbol: 'bed' },
  { kind: 'wardrobe', label: '붙박이장', group: '침실', w: 1800, d: 600, h: 2100, color: '#d9cbb5', symbol: 'wardrobe' },
  { kind: 'desk', label: '책상', group: '침실', w: 1200, d: 600, h: 720, color: '#c9a980', symbol: 'desk' },
  { kind: 'sofa-3', label: '3인 소파', group: '거실', w: 2100, d: 900, h: 800, color: '#8a96a3', symbol: 'sofa' },
  { kind: 'sofa-2', label: '2인 소파', group: '거실', w: 1600, d: 850, h: 800, color: '#8a96a3', symbol: 'sofa' },
  { kind: 'tv-stand', label: 'TV장', group: '거실', w: 1800, d: 400, h: 500, color: '#5b4b3d', symbol: 'tv' },
  { kind: 'counter', label: '일자 주방', group: '주방', w: 2400, d: 600, h: 900, color: '#f1f0ec', symbol: 'counter' },
  { kind: 'fridge', label: '냉장고', group: '주방', w: 900, d: 750, h: 1800, color: '#c7ccd2', symbol: 'fridge' },
  { kind: 'table-4', label: '4인 식탁', group: '주방', w: 1400, d: 800, h: 740, color: '#b48a5f', symbol: 'table' },
  { kind: 'toilet', label: '양변기', group: '욕실', w: 400, d: 700, h: 750, color: '#ffffff', symbol: 'toilet' },
  { kind: 'basin', label: '세면대', group: '욕실', w: 600, d: 450, h: 850, color: '#ffffff', symbol: 'basin' },
  { kind: 'shower', label: '샤워부스', group: '욕실', w: 900, d: 900, h: 2000, color: '#cfe3ea', symbol: 'shower' },
  { kind: 'bathtub', label: '욕조', group: '욕실', w: 1500, d: 750, h: 550, color: '#ffffff', symbol: 'bathtub' },
  { kind: 'washer', label: '세탁기', group: '수납·기타', w: 650, d: 650, h: 900, color: '#e2e5e8', symbol: 'washer' },
  { kind: 'shoes', label: '신발장', group: '수납·기타', w: 1200, d: 400, h: 1200, color: '#d9cbb5', symbol: 'shoes' },
];

const byKind = new Map(FURNITURE.map((f) => [f.kind, f]));

export function furnitureDef(kind: string): FurnitureDef {
  return byKind.get(kind) ?? FURNITURE[0];
}

/**
 * 방 종류별 기본 세트. anchor: 붙일 벽(위·아래·왼쪽·오른쪽)과 벽을 따라 놓을 위치
 * - along: 'start' | 'center' | 'end'
 */
export interface SetItem {
  kind: string;
  wall: 'top' | 'bottom' | 'left' | 'right' | 'center';
  along: 'start' | 'center' | 'end';
}

export const ROOM_SETS: Partial<Record<RoomType, SetItem[]>> = {
  bedroom: [
    { kind: 'bed-queen', wall: 'top', along: 'center' },
    { kind: 'wardrobe', wall: 'bottom', along: 'end' },
  ],
  living: [
    { kind: 'sofa-3', wall: 'bottom', along: 'center' },
    { kind: 'tv-stand', wall: 'top', along: 'center' },
  ],
  kitchen: [
    { kind: 'counter', wall: 'top', along: 'start' },
    { kind: 'fridge', wall: 'top', along: 'end' },
    { kind: 'table-4', wall: 'center', along: 'center' },
  ],
  bath: [
    { kind: 'toilet', wall: 'top', along: 'start' },
    { kind: 'basin', wall: 'top', along: 'end' },
    { kind: 'shower', wall: 'bottom', along: 'end' },
  ],
  entry: [{ kind: 'shoes', wall: 'left', along: 'center' }],
  dress: [{ kind: 'wardrobe', wall: 'top', along: 'center' }],
  utility: [{ kind: 'washer', wall: 'top', along: 'start' }],
};
