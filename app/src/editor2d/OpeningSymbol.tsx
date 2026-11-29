import type { Opening } from '../domain/types';
import { openingDef } from '../domain/catalog/openings';

interface Props {
  opening: Opening;
  /** 벽 두께 mm */
  thickness: number;
  px: number;
  color?: string;
  selected?: boolean;
}

/**
 * 창·문 2D 기호. 가로벽(axis=h) 기준으로 그린 뒤, 세로벽은 x↔y 를 바꾸는 변환으로 재사용.
 * u = 벽 방향 좌표, v = 벽에 수직인 좌표
 */
export function OpeningSymbol({ opening: o, thickness, px, color = '#1c2430', selected }: Props) {
  const def = openingDef(o.subtype);
  const t = Math.max(thickness, 80);
  const a = o.offset - o.width / 2;
  const b = o.offset + o.width / 2;
  const v0 = o.line;
  const sw = 1.3 * px;
  const stroke = selected ? 'var(--brand)' : color;

  let symbol: React.ReactNode;
  if (def.symbol === 'window') {
    symbol = (
      <>
        <rect x={a} y={v0 - t / 2} width={o.width} height={t} fill="#fff" stroke={stroke} strokeWidth={sw} />
        <line x1={a} y1={v0 - t * 0.12} x2={b} y2={v0 - t * 0.12} stroke={stroke} strokeWidth={sw} />
        <line x1={a} y1={v0 + t * 0.12} x2={b} y2={v0 + t * 0.12} stroke={stroke} strokeWidth={sw} />
      </>
    );
  } else if (def.symbol === 'slide') {
    const half = o.width / 2;
    symbol = (
      <>
        <rect x={a} y={v0 - t / 2} width={o.width} height={t} fill="#fff" />
        <rect x={a} y={v0 - t * 0.25} width={half + 40} height={t * 0.18} fill="#fff" stroke={stroke} strokeWidth={sw} />
        <rect x={a + half - 40} y={v0 + t * 0.07} width={half + 40} height={t * 0.18} fill="#fff" stroke={stroke} strokeWidth={sw} />
      </>
    );
  } else {
    const s = o.swing ?? 1;
    const face = v0 + (s * t) / 2;
    const leaf = (hinge: number, other: number, len: number) => {
      const tipV = face + s * len;
      const sweep = (other > hinge) === (s === 1) ? 0 : 1;
      return (
        <>
          <line x1={hinge} y1={face} x2={hinge} y2={tipV} stroke={stroke} strokeWidth={sw * 1.6} />
          <path d={`M ${hinge} ${tipV} A ${len} ${len} 0 0 ${sweep} ${other} ${face}`} fill="none" stroke={stroke} strokeWidth={sw * 0.8} strokeDasharray={`${4 * px} ${3 * px}`} />
        </>
      );
    };
    symbol = (
      <>
        <rect x={a} y={v0 - t / 2} width={o.width} height={t} fill="#fff" />
        <line x1={a} y1={v0 - t / 2} x2={a} y2={v0 + t / 2} stroke={stroke} strokeWidth={sw} />
        <line x1={b} y1={v0 - t / 2} x2={b} y2={v0 + t / 2} stroke={stroke} strokeWidth={sw} />
        {def.symbol === 'double'
          ? (<>{leaf(a, o.offset, o.width / 2)}{leaf(b, o.offset, o.width / 2)}</>)
          : o.hinge === 'end' ? leaf(b, a, o.width) : leaf(a, b, o.width)}
      </>
    );
  }

  return <g transform={o.axis === 'v' ? 'matrix(0 1 1 0 0 0)' : undefined}>{symbol}</g>;
}
