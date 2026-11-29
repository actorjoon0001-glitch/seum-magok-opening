import type { RoofType, WallMaterial } from '../types';

export const WALL_MATERIALS: readonly { id: WallMaterial; label: string }[] = [
  { id: 'metal', label: '메탈 패널' },
  { id: 'brick', label: '벽돌' },
  { id: 'ceramic', label: '세라믹 사이딩' },
  { id: 'wood', label: '우드 사이딩' },
  { id: 'stucco', label: '스타코' },
];

export const ROOF_TYPES: readonly { id: RoofType; label: string }[] = [
  { id: 'flat', label: '평지붕' },
  { id: 'gable', label: '박공지붕' },
  { id: 'shed', label: '외쪽지붕' },
];

export const wallMaterialLabel = (id: WallMaterial) => WALL_MATERIALS.find((m) => m.id === id)?.label ?? id;
export const roofTypeLabel = (id: RoofType) => ROOF_TYPES.find((r) => r.id === id)?.label ?? id;
