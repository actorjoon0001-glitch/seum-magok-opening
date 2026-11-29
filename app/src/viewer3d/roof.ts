import * as THREE from 'three';
import type { Exterior, Rect } from '../domain/types';
import { applyWorldUV } from './textures';
import * as mats from './materials';

const M = 0.001;
const THICK = 0.14;

/** 지붕 치수 계산 (m). 용마루는 긴 변 방향 */
export function roofLayout(footprint: Rect, roof: Exterior['roof']) {
  const along = footprint.w >= footprint.h ? 'x' : 'z';
  const span = (along === 'x' ? footprint.h : footprint.w) * M;
  const length = (along === 'x' ? footprint.w : footprint.h) * M;
  const tan = Math.tan((roof.pitch * Math.PI) / 180);
  const rise = roof.type === 'gable' ? (span / 2) * tan : roof.type === 'shed' ? span * tan : 0;
  return { along, span, length, tan, rise } as const;
}

/**
 * 지붕 + 박공 벽 채움. footprint: 외벽 바깥선 기준 실내 외곽(mm), height: 벽 높이(m)
 */
export function buildRoof(footprint: Rect, exterior: Exterior, height: number, wallThickness: number): THREE.Group {
  const group = new THREE.Group();
  const { roof } = exterior;
  const oh = roof.overhang * M;
  const { along, span, length, tan, rise } = roofLayout(footprint, roof);
  const cx = (footprint.x + footprint.w / 2) * M;
  const cz = (footprint.y + footprint.h / 2) * M;
  const roofMat = mats.roof(roof.color, roof.type !== 'flat');
  const wallMat = mats.exteriorWall(exterior.wallMaterial, exterior.wallColor);
  const t = wallThickness * M;

  /** 단면 모양(가로=폭 방향 u, 세로=높이)을 길이 방향으로 밀어 만든 형상을 제자리에 */
  const extrude = (shape: THREE.Shape, depth: number, material: THREE.Material, offset = 0) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    g.translate(0, 0, -depth / 2 + offset);
    // 단면의 u 를 폭 축으로: along=x 면 u→z, 길이→x
    if (along === 'x') g.rotateY(-Math.PI / 2);
    g.translate(cx, 0, cz);
    applyWorldUV(g);
    const mesh = new THREE.Mesh(g, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  const half = span / 2;
  const vt = THICK / Math.cos(Math.atan(tan));

  if (roof.type === 'flat') {
    const s = new THREE.Shape();
    const e = Math.min(oh, 0.3);
    s.moveTo(-half - e, height);
    s.lineTo(half + e, height);
    s.lineTo(half + e, height + 0.28);
    s.lineTo(-half - e, height + 0.28);
    s.closePath();
    group.add(extrude(s, length + e * 2, mats.roof(roof.color, false)));
    return group;
  }

  if (roof.type === 'gable') {
    const s = new THREE.Shape();
    const eaveY = height - oh * tan;
    s.moveTo(-half - oh, eaveY);
    s.lineTo(0, height + rise);
    s.lineTo(half + oh, eaveY);
    s.lineTo(half + oh, eaveY + vt);
    s.lineTo(0, height + rise + vt);
    s.lineTo(-half - oh, eaveY + vt);
    s.closePath();
    group.add(extrude(s, length + oh * 2, roofMat));
    // 박공 삼각형 (양 끝 외벽 위)
    const tri = new THREE.Shape();
    tri.moveTo(-half, height);
    tri.lineTo(0, height + rise);
    tri.lineTo(half, height);
    tri.closePath();
    for (const sgn of [-1, 1]) group.add(extrude(tri, t, wallMat, sgn * (length / 2 - t / 2)));
    return group;
  }

  // 외쪽지붕: u=-half 쪽이 낮고 +half 쪽이 높다
  const s = new THREE.Shape();
  const lowY = height - oh * tan;
  const highY = height + (span + oh) * tan;
  s.moveTo(-half - oh, lowY);
  s.lineTo(half + oh, highY);
  s.lineTo(half + oh, highY + vt);
  s.lineTo(-half - oh, lowY + vt);
  s.closePath();
  group.add(extrude(s, length + oh * 2, roofMat));
  const tri = new THREE.Shape();
  tri.moveTo(-half, height);
  tri.lineTo(half, height + rise);
  tri.lineTo(half, height);
  tri.closePath();
  for (const sgn of [-1, 1]) group.add(extrude(tri, t, wallMat, sgn * (length / 2 - t / 2)));
  // 높은 쪽 긴 벽 위 띠
  const strip = new THREE.Shape();
  strip.moveTo(half - t, height);
  strip.lineTo(half, height);
  strip.lineTo(half, height + rise);
  strip.lineTo(half - t, height + rise - t * tan);
  strip.closePath();
  group.add(extrude(strip, length, wallMat));
  return group;
}
