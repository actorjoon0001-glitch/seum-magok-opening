import type { OpeningKind } from '../types';

export interface OpeningDef {
  subtype: string;
  kind: OpeningKind;
  label: string;
  width: number;
  height: number;
  sill: number;
  /** 2D 기호 */
  symbol: 'window' | 'swing' | 'double' | 'slide';
}

export const OPENING_TYPES: readonly OpeningDef[] = [
  { subtype: 'slide-window', kind: 'window', label: '미서기창', width: 1500, height: 1200, sill: 900, symbol: 'window' },
  { subtype: 'fixed-window', kind: 'window', label: '고정창', width: 1200, height: 1200, sill: 900, symbol: 'window' },
  { subtype: 'high-window', kind: 'window', label: '욕실 고창', width: 600, height: 600, sill: 1500, symbol: 'window' },
  { subtype: 'full-window', kind: 'window', label: '전면 통창', width: 2400, height: 2100, sill: 0, symbol: 'window' },
  { subtype: 'swing-door', kind: 'door', label: '여닫이문', width: 900, height: 2100, sill: 0, symbol: 'swing' },
  { subtype: 'slide-door', kind: 'door', label: '미닫이문', width: 900, height: 2100, sill: 0, symbol: 'slide' },
  { subtype: 'entrance-door', kind: 'door', label: '현관문', width: 1000, height: 2200, sill: 0, symbol: 'swing' },
  { subtype: 'double-door', kind: 'door', label: '양개문', width: 1600, height: 2100, sill: 0, symbol: 'double' },
];

const bySubtype = new Map(OPENING_TYPES.map((d) => [d.subtype, d]));

export function openingDef(subtype: string): OpeningDef {
  return bySubtype.get(subtype) ?? OPENING_TYPES[0];
}

export function openingTypesOf(kind: OpeningKind): OpeningDef[] {
  return OPENING_TYPES.filter((d) => d.kind === kind);
}
