import * as THREE from 'three';
import { applyWorldUV } from './textures';

/** 중심 (cx,cy,cz), 크기 (w,h,d) m 인 상자. 형상을 직접 옮겨 월드 UV 적용 */
export function box(
  w: number, h: number, d: number,
  cx: number, cy: number, cz: number,
  material: THREE.Material | THREE.Material[],
  { worldUV = true, shadow = true } = {},
): THREE.Mesh {
  const g = new THREE.BoxGeometry(Math.max(w, 0.001), Math.max(h, 0.001), Math.max(d, 0.001));
  g.translate(cx, cy, cz);
  if (worldUV) applyWorldUV(g);
  const m = new THREE.Mesh(g, material);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}

/** 지역 좌표(그룹 안)용 상자: 형상은 원점 중심, mesh 위치로 배치 */
export function localBox(w: number, h: number, d: number, x: number, y: number, z: number, material: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function cylinder(r: number, h: number, x: number, y: number, z: number, material: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** 그룹 아래 모든 형상 해제 (재질은 공유 캐시라 해제하지 않음) */
export function disposeGeometries(obj: THREE.Object3D) {
  obj.traverse((o) => {
    if ((o as THREE.Mesh).geometry) (o as THREE.Mesh).geometry.dispose();
  });
}
