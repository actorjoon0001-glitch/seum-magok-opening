import * as THREE from 'three';
import type { Opening, Plan, Room } from '../domain/types';
import { buildWalls, type Wall } from '../domain/walls';
import { hostWall } from '../domain/openings';
import { openingDef } from '../domain/catalog/openings';
import { isOutdoor } from '../domain/area';
import { boundsOf } from '../domain/geometry';
import { wallPieces } from './wallPieces';
import { buildFurniture } from './furniture3d';
import { buildRoof } from './roof';
import { box, localBox } from './shapes';
import * as mats from './materials';

const M = 0.001;

export interface HouseModel {
  group: THREE.Group;
  /** 지붕 끄기 때 숨길 것 (지붕 + 천장) */
  roof: THREE.Object3D;
  /** 실내 외곽 (m) */
  bounds: THREE.Box3;
  walls: Wall[];
}

const FLOOR_TILE = new Set(['bath', 'entry', 'utility']);

function floorMaterial(room: Room) {
  if (room.type === 'deck') return mats.textured('deck', '#ffffff', 0.9);
  if (FLOOR_TILE.has(room.type)) return mats.textured('floor-tile', '#ffffff', 0.5);
  return mats.textured('floor-wood', '#ffffff', 0.65);
}

/** 벽 하나 → 창·문 자리를 비운 상자들 */
function buildWall(wall: Wall, openings: Opening[], plan: Plan, group: THREE.Group) {
  const H = plan.settings.wallHeight;
  const t = wall.thickness * M;
  const int = mats.interiorWall();
  const ext = mats.exteriorWall(plan.exterior.wallMaterial, plan.exterior.wallColor);
  // BoxGeometry 면 순서: +x, -x, +y, -y, +z, -z
  let faces: THREE.Material[];
  if (wall.kind === 'exterior') {
    faces = wall.axis === 'h'
      ? [ext, ext, int, int, wall.outside === 1 ? ext : int, wall.outside === -1 ? ext : int]
      : [wall.outside === 1 ? ext : int, wall.outside === -1 ? ext : int, int, int, ext, ext];
  } else {
    faces = [int, int, int, int, int, int];
  }
  for (const p of wallPieces(wall, openings, H)) {
    const len = (p.end - p.start) * M;
    const mid = ((p.start + p.end) / 2) * M;
    const hy = ((p.bottom + p.top) / 2) * M;
    const hh = (p.top - p.bottom) * M;
    const mesh = wall.axis === 'h'
      ? box(len, hh, t, mid, hy, wall.line * M, faces)
      : box(t, hh, len, wall.line * M, hy, mid, faces);
    group.add(mesh);
  }
}

/** 창·문 3D: 벽 방향 지역 좌표(x=벽 방향, z=벽 수직)로 만든 뒤 회전 */
function buildOpening(o: Opening, wall: Wall): THREE.Group {
  const def = openingDef(o.subtype);
  const g = new THREE.Group();
  const w = o.width * M;
  const h = o.height * M;
  const sill = o.sill * M;
  const t = wall.thickness * M;
  const fr = mats.frame();
  const f = 0.05; // 프레임 굵기
  const depth = 0.08;
  // 세로벽은 x↔z 를 바꾸는 반사가 되므로 수직 방향 부호를 뒤집어 보정
  const flip = o.axis === 'v' ? -1 : 1;

  if (o.kind === 'window') {
    g.add(localBox(w, f, depth, 0, sill + f / 2, 0, fr));
    g.add(localBox(w, f, depth, 0, sill + h - f / 2, 0, fr));
    g.add(localBox(f, h, depth, -w / 2 + f / 2, sill + h / 2, 0, fr));
    g.add(localBox(f, h, depth, w / 2 - f / 2, sill + h / 2, 0, fr));
    if (o.subtype === 'slide-window' || o.subtype === 'full-window') g.add(localBox(f * 0.8, h, depth, 0, sill + h / 2, 0, fr));
    const pane = localBox(w - f * 2, h - f * 2, 0.012, 0, sill + h / 2, 0, mats.glass());
    pane.castShadow = false;
    g.add(pane);
    // 바깥 창턱
    if (sill > 0 && wall.kind === 'exterior') {
      g.add(localBox(w + 0.06, 0.03, 0.12, 0, sill - 0.015, flip * wall.outside * (t / 2 + 0.02), mats.plain('#d9d9d9')));
    }
  } else {
    // 문틀
    g.add(localBox(0.04, h, t + 0.02, -w / 2 + 0.02, h / 2, 0, fr));
    g.add(localBox(0.04, h, t + 0.02, w / 2 - 0.02, h / 2, 0, fr));
    g.add(localBox(w, 0.04, t + 0.02, 0, h - 0.02, 0, fr));
    const leafMat = o.subtype === 'entrance-door' ? mats.plain('#2d3237', { roughness: 0.4, metalness: 0.3 }) : mats.plain('#b8916a', { roughness: 0.6 });
    const s = (o.swing ?? 1) * flip;
    const swingLeaf = (hingeX: number, dir: 1 | -1, len: number, angle: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(hingeX, 0, (s * t) / 2);
      const leaf = localBox(len - 0.04, h - 0.05, 0.04, (dir * len) / 2, (h - 0.05) / 2, 0, leafMat);
      pivot.add(leaf);
      pivot.add(localBox(0.12, 0.025, 0.05, dir * (len - 0.12), 1.0, s * 0.04, mats.plain('#c9ccd0', { metalness: 0.8, roughness: 0.3 })));
      pivot.rotation.y = -s * dir * angle;
      g.add(pivot);
    };
    const open = (70 * Math.PI) / 180;
    if (def.symbol === 'swing') {
      const atStart = o.hinge !== 'end';
      swingLeaf(atStart ? -w / 2 : w / 2, atStart ? 1 : -1, w, o.subtype === 'entrance-door' ? 0 : open);
    } else if (def.symbol === 'double') {
      swingLeaf(-w / 2, 1, w / 2, open);
      swingLeaf(w / 2, -1, w / 2, open);
    } else {
      g.add(localBox(w / 2 + 0.05, h - 0.05, 0.035, -w / 4, (h - 0.05) / 2, (t / 2) * 0.4, leafMat));
    }
  }

  if (o.axis === 'h') {
    g.position.set(o.offset * M, 0, o.line * M);
  } else {
    g.position.set(o.line * M, 0, o.offset * M);
    g.rotation.y = -Math.PI / 2;
  }
  return g;
}

export function buildHouse(plan: Plan): HouseModel {
  const group = new THREE.Group();
  const roofGroup = new THREE.Group();
  const walls = buildWalls(plan);
  const H = plan.settings.wallHeight * M;
  const e = plan.settings.extWall / 2;
  const indoor = plan.rooms.filter((r) => !isOutdoor(r));

  // 기초 + 바닥 + 천장
  for (const r of plan.rooms) {
    const cx = (r.x + r.w / 2) * M;
    const cz = (r.y + r.h / 2) * M;
    if (isOutdoor(r)) {
      group.add(box(r.w * M, 0.06, r.h * M, cx, -0.12, cz, floorMaterial(r)));
      group.add(box(r.w * M - 0.1, 0.25, r.h * M - 0.1, cx, -0.3, cz, mats.plain('#6e5a46')));
      continue;
    }
    group.add(box((r.w + e * 2) * M, 0.4, (r.h + e * 2) * M, cx, -0.2 - 0.02, cz, mats.concrete(), { shadow: false }));
    group.add(box(r.w * M, 0.02, r.h * M, cx, -0.01, cz, floorMaterial(r), { shadow: false }));
    roofGroup.add(box(r.w * M, 0.02, r.h * M, cx, H + 0.01, cz, mats.ceiling(), { shadow: false }));
  }

  // 벽
  for (const w of walls) {
    if (w.kind === 'open') continue;
    const ops = plan.openings.filter((o) => hostWall(walls, o)?.id === w.id);
    buildWall(w, ops, plan, group);
  }

  // 창·문
  for (const o of plan.openings) {
    const w = hostWall(walls, o);
    if (w) group.add(buildOpening(o, w));
  }

  // 가구
  for (const f of plan.furniture) group.add(buildFurniture(f));

  // 지붕
  const fb = boundsOf(indoor);
  if (fb) {
    const footprint = { x: fb.x - e, y: fb.y - e, w: fb.w + e * 2, h: fb.h + e * 2 };
    roofGroup.add(buildRoof(footprint, plan.exterior, H, plan.settings.extWall));
  }
  group.add(roofGroup);

  const bounds = fb
    ? new THREE.Box3(new THREE.Vector3(fb.x * M, 0, fb.y * M), new THREE.Vector3((fb.x + fb.w) * M, H, (fb.y + fb.h) * M))
    : new THREE.Box3(new THREE.Vector3(-5, 0, -5), new THREE.Vector3(5, 3, 5));
  return { group, roof: roofGroup, bounds, walls };
}
