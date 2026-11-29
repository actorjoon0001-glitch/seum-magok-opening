import * as THREE from 'three';
import type { WallMaterial } from '../domain/types';

/**
 * 절차적(코드로 그린) 텍스처. 밝은 무늬만 그리고 색은 재질 color 로 곱한다.
 * tile: 텍스처 한 장이 덮는 실제 크기(m)
 */
interface TexSpec {
  tile: number;
  draw: (g: CanvasRenderingContext2D, s: number) => void;
}

const rand = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

function noise(g: CanvasRenderingContext2D, s: number, amount: number, seed = 7) {
  const r = rand(seed);
  const img = g.getImageData(0, 0, s, s);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * amount;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
}

const SPECS: Record<WallMaterial | 'roof-seam' | 'floor-wood' | 'floor-tile' | 'deck' | 'grass', TexSpec> = {
  metal: {
    tile: 1,
    draw: (g, s) => {
      g.fillStyle = '#f4f4f4';
      g.fillRect(0, 0, s, s);
      const ribs = 4;
      for (let i = 0; i < ribs; i++) {
        const x = (i / ribs) * s;
        g.fillStyle = '#c9c9c9';
        g.fillRect(x, 0, s * 0.02, s);
        g.fillStyle = '#ffffff';
        g.fillRect(x + s * 0.02, 0, s * 0.015, s);
      }
    },
  },
  brick: {
    tile: 0.84,
    draw: (g, s) => {
      g.fillStyle = '#d8d4ce';
      g.fillRect(0, 0, s, s);
      const rows = 12;
      const cols = 4;
      const r = rand(3);
      for (let row = 0; row < rows; row++) {
        const y = (row / rows) * s;
        const shift = row % 2 ? s / cols / 2 : 0;
        for (let c = -1; c < cols; c++) {
          const x = (c / cols) * s + shift;
          const v = 225 + Math.floor(r() * 30);
          g.fillStyle = `rgb(${v},${v - 8},${v - 14})`;
          g.fillRect(x + 2, y + 2, s / cols - 4, s / rows - 4);
        }
      }
      noise(g, s, 14);
    },
  },
  ceramic: {
    tile: 1.2,
    draw: (g, s) => {
      g.fillStyle = '#f1f1f1';
      g.fillRect(0, 0, s, s);
      g.fillStyle = '#b9b9b9';
      g.fillRect(0, 0, s, 3);
      g.fillRect(0, s / 2, s, 3);
      g.fillRect(0, 0, 3, s);
      g.fillRect(s / 2, 0, 3, s);
      noise(g, s, 8, 11);
    },
  },
  wood: {
    tile: 1.2,
    draw: (g, s) => {
      const boards = 8;
      const r = rand(5);
      for (let i = 0; i < boards; i++) {
        const y = (i / boards) * s;
        const v = 228 + Math.floor(r() * 24);
        g.fillStyle = `rgb(${v},${v - 6},${v - 14})`;
        g.fillRect(0, y, s, s / boards);
        g.fillStyle = 'rgba(0,0,0,0.25)';
        g.fillRect(0, y + s / boards - 3, s, 3);
        g.strokeStyle = 'rgba(120,90,60,0.12)';
        for (let k = 0; k < 6; k++) {
          g.beginPath();
          const yy = y + r() * (s / boards);
          g.moveTo(0, yy);
          g.bezierCurveTo(s * 0.3, yy + 3, s * 0.6, yy - 3, s, yy);
          g.stroke();
        }
      }
    },
  },
  stucco: {
    tile: 1,
    draw: (g, s) => {
      g.fillStyle = '#efefef';
      g.fillRect(0, 0, s, s);
      noise(g, s, 26, 13);
    },
  },
  'roof-seam': {
    tile: 1,
    draw: (g, s) => {
      g.fillStyle = '#e6e6e6';
      g.fillRect(0, 0, s, s);
      for (let i = 0; i < 2; i++) {
        g.fillStyle = '#9a9a9a';
        g.fillRect((i / 2) * s, 0, s * 0.03, s);
      }
    },
  },
  'floor-wood': {
    tile: 1.8,
    draw: (g, s) => {
      const r = rand(17);
      const rows = 10;
      for (let i = 0; i < rows; i++) {
        const y = (i / rows) * s;
        let x = -r() * s * 0.5;
        while (x < s) {
          const len = s * (0.4 + r() * 0.4);
          const v = 200 + Math.floor(r() * 30);
          g.fillStyle = `rgb(${v},${v - 30},${v - 70})`;
          g.fillRect(x, y, len, s / rows);
          g.fillStyle = 'rgba(60,40,20,0.35)';
          g.fillRect(x, y, 2, s / rows);
          x += len;
        }
        g.fillStyle = 'rgba(60,40,20,0.3)';
        g.fillRect(0, y, s, 2);
      }
      noise(g, s, 10, 19);
    },
  },
  'floor-tile': {
    tile: 1.2,
    draw: (g, s) => {
      g.fillStyle = '#e9e8e4';
      g.fillRect(0, 0, s, s);
      g.fillStyle = '#c2c0ba';
      for (let i = 0; i < 2; i++) {
        g.fillRect((i / 2) * s, 0, 3, s);
        g.fillRect(0, (i / 2) * s, s, 3);
      }
      noise(g, s, 6, 23);
    },
  },
  deck: {
    tile: 1.4,
    draw: (g, s) => {
      const r = rand(29);
      const boards = 10;
      for (let i = 0; i < boards; i++) {
        const x = (i / boards) * s;
        const v = 150 + Math.floor(r() * 30);
        g.fillStyle = `rgb(${v},${v - 40},${v - 80})`;
        g.fillRect(x, 0, s / boards, s);
        g.fillStyle = 'rgba(30,20,10,0.55)';
        g.fillRect(x, 0, 3, s);
      }
      noise(g, s, 12, 31);
    },
  },
  grass: {
    tile: 4,
    draw: (g, s) => {
      g.fillStyle = '#93a879';
      g.fillRect(0, 0, s, s);
      noise(g, s, 30, 37);
    },
  },
};

const cache = new Map<string, THREE.Texture>();

export type TextureName = keyof typeof SPECS;

/** 1m 당 반복 수가 반영된 텍스처 (월드 좌표 UV 를 쓰는 형상용) */
export function texture(name: TextureName): THREE.Texture {
  const hit = cache.get(name);
  if (hit) return hit;
  const spec = SPECS[name];
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d', { willReadFrequently: true })!;
  spec.draw(g, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1 / spec.tile, 1 / spec.tile);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cache.set(name, tex);
  return tex;
}

/**
 * 월드 좌표 상자 투영 UV: 면 방향에 따라 (x,y)/(z,y)/(x,z) 를 UV 로 쓴다.
 * 형상을 제자리로 옮긴(translate) 뒤 호출해야 조각 사이 무늬가 이어진다.
 */
export function applyWorldUV(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const pos = geometry.getAttribute('position');
  const nor = geometry.getAttribute('normal');
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i));
    const ny = Math.abs(nor.getY(i));
    const nz = Math.abs(nor.getZ(i));
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (ny >= nx && ny >= nz) {
      uv[i * 2] = x;
      uv[i * 2 + 1] = z;
    } else if (nx >= nz) {
      uv[i * 2] = z;
      uv[i * 2 + 1] = y;
    } else {
      uv[i * 2] = x;
      uv[i * 2 + 1] = y;
    }
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geometry;
}
