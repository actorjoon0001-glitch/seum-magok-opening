import type { RoomType } from '../types';

export interface RoomTypeDef {
  type: RoomType;
  label: string;
  /** 2D 도면 바닥 색 */
  fill: string;
  /** 새로 만들 때 기본 크기 mm */
  defaultSize: [number, number];
}

export const ROOM_TYPES: readonly RoomTypeDef[] = [
  { type: 'living', label: '거실', fill: '#F6EBD9', defaultSize: [4800, 3600] },
  { type: 'kitchen', label: '주방', fill: '#EFE3CF', defaultSize: [3000, 2400] },
  { type: 'bedroom', label: '침실', fill: '#E4EDF5', defaultSize: [3600, 3300] },
  { type: 'bath', label: '욕실', fill: '#DDEFF0', defaultSize: [2100, 1800] },
  { type: 'entry', label: '현관', fill: '#ECE8E2', defaultSize: [1500, 1500] },
  { type: 'dress', label: '드레스룸', fill: '#EEE5F0', defaultSize: [1800, 1500] },
  { type: 'utility', label: '다용도실', fill: '#E8EBE4', defaultSize: [1800, 1500] },
  { type: 'storage', label: '창고', fill: '#E9E6DF', defaultSize: [1500, 1200] },
  { type: 'deck', label: '데크', fill: '#E3D3BC', defaultSize: [3600, 1800] },
];

const byType = new Map(ROOM_TYPES.map((d) => [d.type, d]));

export function roomTypeDef(type: RoomType): RoomTypeDef {
  const def = byType.get(type);
  if (!def) throw new Error(`알 수 없는 방 종류: ${type}`);
  return def;
}
