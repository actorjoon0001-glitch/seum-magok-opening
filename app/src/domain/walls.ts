import type { Id, OpenWall, Plan, Room } from './types';
import { isOutdoor } from './area';

export type WallKind = 'exterior' | 'interior' | 'open';

/**
 * 방에서 계산되는 벽 선분. 저장하지 않는다.
 * axis=h: y=line 위의 가로 벽 (start..end 는 x), axis=v: x=line 위의 세로 벽 (start..end 는 y)
 */
export interface Wall {
  id: string;
  axis: 'h' | 'v';
  line: number;
  start: number;
  end: number;
  kind: WallKind;
  thickness: number;
  /** 외벽의 바깥 방향 (수직축 기준 -1 / +1). 내벽·오픈은 0 */
  outside: -1 | 0 | 1;
  /** 이 벽을 사이에 둔 방 쌍들 (내벽·오픈) */
  pairs: OpenWall[];
  /** 이 벽에 닿은 방 id */
  rooms: Id[];
}

interface Edge {
  axis: 'h' | 'v';
  line: number;
  start: number;
  end: number;
  /** 방이 선의 어느 쪽에 있는지: -1(작은 좌표 쪽) / +1(큰 좌표 쪽) */
  side: -1 | 1;
  room: Room;
}

function edgesOf(r: Room): Edge[] {
  return [
    { axis: 'h', line: r.y, start: r.x, end: r.x + r.w, side: 1, room: r },
    { axis: 'h', line: r.y + r.h, start: r.x, end: r.x + r.w, side: -1, room: r },
    { axis: 'v', line: r.x, start: r.y, end: r.y + r.h, side: 1, room: r },
    { axis: 'v', line: r.x + r.w, start: r.y, end: r.y + r.h, side: -1, room: r },
  ];
}

export function pairKey(a: Id, b: Id): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function sortedPair(a: Id, b: Id): OpenWall {
  return a < b ? [a, b] : [b, a];
}

interface Piece {
  start: number;
  end: number;
  kind: WallKind;
  outside: -1 | 0 | 1;
  pair?: OpenWall;
  rooms: Id[];
}

/** 방 배치 → 벽 목록 */
export function buildWalls(plan: Pick<Plan, 'rooms' | 'openWalls' | 'settings'>): Wall[] {
  const open = new Set(plan.openWalls.map(([a, b]) => pairKey(a, b)));
  const groups = new Map<string, Edge[]>();
  for (const r of plan.rooms) {
    for (const e of edgesOf(r)) {
      const key = `${e.axis}:${e.line}`;
      const list = groups.get(key);
      if (list) list.push(e);
      else groups.set(key, [e]);
    }
  }

  const walls: Wall[] = [];
  for (const edges of groups.values()) {
    const { axis, line } = edges[0];
    const points = [...new Set(edges.flatMap((e) => [e.start, e.end]))].sort((a, b) => a - b);
    const pieces: Piece[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const covering = edges.filter((e) => e.start <= a && e.end >= b);
      const neg = covering.find((e) => e.side === -1)?.room;
      const pos = covering.find((e) => e.side === 1)?.room;
      const negIn = !!neg && !isOutdoor(neg);
      const posIn = !!pos && !isOutdoor(pos);
      const rooms = [neg?.id, pos?.id].filter((x): x is Id => !!x);
      if (negIn && posIn) {
        const pair = sortedPair(neg!.id, pos!.id);
        const kind: WallKind = open.has(pairKey(neg!.id, pos!.id)) ? 'open' : 'interior';
        pieces.push({ start: a, end: b, kind, outside: 0, pair, rooms });
      } else if (negIn || posIn) {
        pieces.push({ start: a, end: b, kind: 'exterior', outside: negIn ? 1 : -1, rooms });
      }
    }

    // 이어지는 같은 종류 조각 합치기
    let cur: (Piece & { pairs: OpenWall[] }) | null = null;
    const flush = () => {
      if (!cur) return;
      const thickness = cur.kind === 'exterior' ? plan.settings.extWall : cur.kind === 'interior' ? plan.settings.intWall : 0;
      walls.push({
        id: `w${axis}${line}_${cur.start}_${cur.end}`,
        axis, line, start: cur.start, end: cur.end, kind: cur.kind, thickness, outside: cur.outside,
        pairs: cur.pairs, rooms: cur.rooms,
      });
      cur = null;
    };
    for (const p of pieces) {
      if (cur && cur.end === p.start && cur.kind === p.kind && cur.outside === p.outside) {
        cur.end = p.end;
        if (p.pair && !cur.pairs.some((q) => pairKey(...q) === pairKey(...p.pair!))) cur.pairs.push(p.pair);
        for (const id of p.rooms) if (!cur.rooms.includes(id)) cur.rooms.push(id);
      } else {
        flush();
        cur = { ...p, pairs: p.pair ? [p.pair] : [], rooms: [...p.rooms] };
      }
    }
    flush();
  }
  return walls;
}

export function wallLength(w: Wall): number {
  return w.end - w.start;
}

/** 벽 사각형 (두께 포함, 모서리 채우도록 양 끝을 두께 절반만큼 연장) */
export function wallRect(w: Wall): { x: number; y: number; w: number; h: number } {
  const t = w.thickness;
  if (w.axis === 'h') return { x: w.start - t / 2, y: w.line - t / 2, w: w.end - w.start + t, h: t };
  return { x: w.line - t / 2, y: w.start - t / 2, w: t, h: w.end - w.start + t };
}

/** 벽 열기/닫기: 벽에 걸린 방 쌍 전체를 openWalls 에 넣거나 뺀다 */
export function setWallOpen(plan: Plan, wall: Wall, openIt: boolean): Plan {
  const keys = new Set(wall.pairs.map(([a, b]) => pairKey(a, b)));
  const rest = plan.openWalls.filter(([a, b]) => !keys.has(pairKey(a, b)));
  return { ...plan, openWalls: openIt ? [...rest, ...wall.pairs] : rest };
}

/** 점에서 벽 중심선까지 거리와 벽 위 투영 위치 */
export function projectToWall(w: Wall, px: number, py: number): { dist: number; offset: number } {
  const along = w.axis === 'h' ? px : py;
  const across = w.axis === 'h' ? py : px;
  const offset = Math.min(w.end, Math.max(w.start, along));
  const dAlong = along - offset;
  const dAcross = across - w.line;
  return { dist: Math.hypot(dAlong, dAcross), offset };
}
