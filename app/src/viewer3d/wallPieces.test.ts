import { describe, expect, it } from 'vitest';
import { wallPieces } from './wallPieces';
import type { Wall } from '../domain/walls';
import type { Opening } from '../domain/types';

const wall: Wall = { id: 'w', axis: 'h', line: 0, start: 0, end: 4000, kind: 'exterior', thickness: 200, outside: -1, pairs: [], rooms: [] };
const win: Opening = { id: 'o', kind: 'window', subtype: 'slide-window', axis: 'h', line: 0, offset: 2000, width: 1000, height: 1200, sill: 900 };

describe('wallPieces', () => {
  it('창 없으면 통째 한 조각 (양끝 연장)', () => {
    expect(wallPieces(wall, [], 2400)).toEqual([{ start: -100, end: 4100, bottom: 0, top: 2400 }]);
  });
  it('창: 좌·창 아래·창 위·우', () => {
    expect(wallPieces(wall, [win], 2400)).toEqual([
      { start: -100, end: 1500, bottom: 0, top: 2400 },
      { start: 1500, end: 2500, bottom: 0, top: 900 },
      { start: 1500, end: 2500, bottom: 2100, top: 2400 },
      { start: 2500, end: 4100, bottom: 0, top: 2400 },
    ]);
  });
  it('문(창대 0)은 아래 조각 없음, 천장까지 닿으면 위 조각도 없음', () => {
    const door = { ...win, kind: 'door' as const, sill: 0, height: 2400, offset: 1000 };
    const pieces = wallPieces(wall, [door], 2400);
    expect(pieces).toEqual([
      { start: -100, end: 500, bottom: 0, top: 2400 },
      { start: 1500, end: 4100, bottom: 0, top: 2400 },
    ]);
  });
});
