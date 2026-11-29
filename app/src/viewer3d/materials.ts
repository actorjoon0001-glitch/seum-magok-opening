import * as THREE from 'three';
import type { WallMaterial } from '../domain/types';
import { texture, type TextureName } from './textures';

const cache = new Map<string, THREE.Material>();

function cached<T extends THREE.Material>(key: string, make: () => T): T {
  const hit = cache.get(key);
  if (hit) return hit as T;
  const m = make();
  cache.set(key, m);
  return m;
}

export function plain(color: string, opts: { roughness?: number; metalness?: number } = {}): THREE.MeshStandardMaterial {
  return cached(`plain:${color}:${opts.roughness ?? 0.8}:${opts.metalness ?? 0}`, () =>
    new THREE.MeshStandardMaterial({ color, roughness: opts.roughness ?? 0.8, metalness: opts.metalness ?? 0 }),
  );
}

export function textured(name: TextureName, color = '#ffffff', roughness = 0.85, metalness = 0): THREE.MeshStandardMaterial {
  return cached(`tex:${name}:${color}:${roughness}:${metalness}`, () =>
    new THREE.MeshStandardMaterial({ map: texture(name), color, roughness, metalness }),
  );
}

const WALL_FINISH: Record<WallMaterial, { roughness: number; metalness: number }> = {
  metal: { roughness: 0.45, metalness: 0.35 },
  brick: { roughness: 0.95, metalness: 0 },
  ceramic: { roughness: 0.6, metalness: 0 },
  wood: { roughness: 0.8, metalness: 0 },
  stucco: { roughness: 0.95, metalness: 0 },
};

export function exteriorWall(material: WallMaterial, color: string) {
  const f = WALL_FINISH[material];
  return textured(material, color, f.roughness, f.metalness);
}

export const interiorWall = () => plain('#f4f2ee', { roughness: 0.95 });
export const ceiling = () => plain('#fbfaf8', { roughness: 1 });
export const concrete = () => plain('#b9b6af', { roughness: 1 });
export const frame = () => plain('#2f3439', { roughness: 0.5, metalness: 0.4 });

export const glass = () =>
  cached('glass', () => new THREE.MeshPhysicalMaterial({ color: '#b8d3e3', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.32, depthWrite: false }));

export function roof(color: string, seam: boolean) {
  return seam ? textured('roof-seam', color, 0.55, 0.3) : plain(color, { roughness: 0.9 });
}
