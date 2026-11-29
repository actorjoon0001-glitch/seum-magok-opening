import * as THREE from 'three';
import type { Furniture } from '../domain/types';
import { furnitureDef } from '../domain/catalog/furniture';
import { plain, glass } from './materials';
import { cylinder, localBox } from './shapes';

const M = 0.001;

/**
 * 가구 3D (단순 형태). 지역 좌표: x=가로, z=깊이(-z 가 등/벽 쪽), y=위. 단위 m
 */
export function buildFurniture(f: Furniture): THREE.Group {
  const def = furnitureDef(f.kind);
  const w = def.w * M;
  const d = def.d * M;
  const h = def.h * M;
  const g = new THREE.Group();
  const main = plain(def.color, { roughness: 0.75 });
  const wood = plain('#a07a55', { roughness: 0.7 });
  const white = plain('#fafafa', { roughness: 0.4 });
  const dark = plain('#2a2d31', { roughness: 0.5 });

  switch (def.symbol) {
    case 'bed': {
      g.add(localBox(w, 0.25, d, 0, 0.125, 0, wood));
      g.add(localBox(w - 0.04, 0.22, d - 0.06, 0, 0.36, 0.02, white));
      g.add(localBox(w, 0.9, 0.06, 0, 0.45, -d / 2 + 0.03, wood));
      const pillows = w > 1.2 ? [-w / 4, w / 4] : [0];
      for (const x of pillows) g.add(localBox(Math.min(0.6, w / 2 - 0.1), 0.12, 0.35, x, 0.52, -d / 2 + 0.3, plain('#ffffff')));
      g.add(localBox(w - 0.02, 0.05, d * 0.55, 0, 0.495, d * 0.2, main));
      break;
    }
    case 'sofa':
      g.add(localBox(w, 0.42, d, 0, 0.21, 0, main));
      g.add(localBox(w, 0.42, 0.22, 0, 0.62, -d / 2 + 0.11, main));
      g.add(localBox(0.2, 0.22, d, -w / 2 + 0.1, 0.53, 0, main));
      g.add(localBox(0.2, 0.22, d, w / 2 - 0.1, 0.53, 0, main));
      break;
    case 'table': {
      g.add(localBox(w, 0.04, d, 0, h - 0.02, 0, main));
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(localBox(0.05, h - 0.04, 0.05, x * (w / 2 - 0.08), (h - 0.04) / 2, z * (d / 2 - 0.08), main));
      for (const x of [-w / 4, w / 4]) {
        for (const z of [-1, 1]) {
          const cz = z * (d / 2 + 0.2);
          g.add(localBox(0.42, 0.45, 0.42, x, 0.225, cz, plain('#d8d2c8')));
          g.add(localBox(0.42, 0.4, 0.04, x, 0.65, cz + z * 0.19, plain('#d8d2c8')));
        }
      }
      break;
    }
    case 'counter':
      g.add(localBox(w, h - 0.04, d, 0, (h - 0.04) / 2, 0, main));
      g.add(localBox(w, 0.04, d, 0, h - 0.02, 0, plain('#3d3f42', { roughness: 0.3 })));
      g.add(localBox(0.7, 0.02, 0.4, -w / 2 + 0.6, h + 0.001, 0, plain('#9aa0a6', { metalness: 0.6, roughness: 0.3 })));
      g.add(localBox(0.6, 0.01, 0.5, w / 2 - 0.45, h + 0.001, 0, dark));
      g.add(localBox(w, 0.7, 0.35, 0, 1.75, -d / 2 + 0.175, main));
      break;
    case 'fridge':
      g.add(localBox(w, h, d, 0, h / 2, 0, plain(def.color, { roughness: 0.3, metalness: 0.5 })));
      g.add(localBox(0.02, h * 0.9, 0.01, 0, h / 2, d / 2 + 0.005, dark));
      break;
    case 'toilet':
      g.add(localBox(w, 0.4, 0.18, 0, 0.55, -d / 2 + 0.09, white));
      g.add(cylinder(w / 2 - 0.02, 0.4, 0, 0.2, 0.08, white));
      break;
    case 'basin':
      g.add(localBox(w, 0.7, d, 0, 0.35, 0, plain('#d9cbb5')));
      g.add(localBox(w, 0.15, d, 0, 0.775, 0, white));
      g.add(localBox(w * 0.8, 0.8, 0.02, 0, 1.45, -d / 2 + 0.01, plain('#cfdde6', { roughness: 0.05, metalness: 0.8 })));
      break;
    case 'shower':
      g.add(localBox(w, 0.05, d, 0, 0.025, 0, white));
      g.add(localBox(0.01, h, d, w / 2, h / 2, 0, glass()));
      g.add(localBox(w, h, 0.01, 0, h / 2, d / 2, glass()));
      g.add(cylinder(0.1, 0.02, 0, h - 0.1, -d / 2 + 0.2, plain('#9aa0a6', { metalness: 0.7, roughness: 0.3 })));
      break;
    case 'bathtub':
      g.add(localBox(w, h, d, 0, h / 2, 0, white));
      g.add(localBox(w - 0.14, 0.02, d - 0.14, 0, h + 0.001, 0, plain('#d4e6ee')));
      break;
    case 'wardrobe':
    case 'shoes': {
      g.add(localBox(w, h, d, 0, h / 2, 0, main));
      const doors = Math.max(1, Math.round(w / 0.6));
      for (let i = 1; i < doors; i++) g.add(localBox(0.008, h - 0.04, 0.005, -w / 2 + (w / doors) * i, h / 2, d / 2 + 0.003, plain('#8d7f6d')));
      break;
    }
    case 'desk':
      g.add(localBox(w, 0.03, d, 0, h - 0.015, 0, main));
      g.add(localBox(0.04, h - 0.03, d, -w / 2 + 0.02, (h - 0.03) / 2, 0, main));
      g.add(localBox(0.04, h - 0.03, d, w / 2 - 0.02, (h - 0.03) / 2, 0, main));
      g.add(localBox(0.48, 0.45, 0.45, 0, 0.225, d / 2 + 0.3, dark));
      break;
    case 'tv':
      g.add(localBox(w, h, d, 0, h / 2, 0, main));
      g.add(localBox(w * 0.75, w * 0.75 * 0.5625, 0.04, 0, h + 0.05 + (w * 0.75 * 0.5625) / 2, -d / 2 + 0.1, dark));
      break;
    case 'washer':
      g.add(localBox(w, h, d, 0, h / 2, 0, plain(def.color, { roughness: 0.4 })));
      g.add(cylinder(0.2, 0.02, 0, h * 0.45, d / 2 + 0.005, dark).rotateX(Math.PI / 2));
      break;
    default:
      g.add(localBox(w, h, d, 0, h / 2, 0, main));
  }

  g.position.set(f.x * M, 0, f.y * M);
  g.rotation.y = (-f.rotation * Math.PI) / 180;
  return g;
}
