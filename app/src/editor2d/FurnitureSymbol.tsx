import type { Furniture } from '../domain/types';
import { furnitureDef } from '../domain/catalog/furniture';

interface Props {
  item: Furniture;
  px: number;
  selected?: boolean;
  ghost?: boolean;
}

/** 가구 평면 기호. 중심 기준 로컬 좌표(-w/2..w/2, -d/2..d/2)로 그리고 회전 */
export function FurnitureSymbol({ item, px, selected, ghost }: Props) {
  const def = furnitureDef(item.kind);
  const { w, d } = def;
  const x0 = -w / 2;
  const y0 = -d / 2;
  const stroke = selected ? 'var(--brand)' : '#6b7480';
  const sw = (selected ? 2 : 1) * px;
  const line = { fill: 'none', stroke, strokeWidth: sw };
  const base = <rect x={x0} y={y0} width={w} height={d} rx={30} fill="#fff" stroke={stroke} strokeWidth={sw} />;

  let inner: React.ReactNode = null;
  switch (def.symbol) {
    case 'bed': {
      const pw = w > 1200 ? (w - 300) / 2 : w - 200;
      inner = (
        <>
          {w > 1200 ? (
            <>
              <rect x={x0 + 100} y={y0 + 100} width={pw} height={350} rx={60} {...line} />
              <rect x={x0 + 200 + pw} y={y0 + 100} width={pw} height={350} rx={60} {...line} />
            </>
          ) : (
            <rect x={x0 + 100} y={y0 + 100} width={pw} height={350} rx={60} {...line} />
          )}
          <line x1={x0} y1={y0 + 600} x2={x0 + w} y2={y0 + 600} {...line} />
        </>
      );
      break;
    }
    case 'sofa':
      inner = (
        <>
          <rect x={x0} y={d / 2 - 250} width={w} height={250} {...line} />
          <rect x={x0} y={y0} width={200} height={d} {...line} />
          <rect x={w / 2 - 200} y={y0} width={200} height={d} {...line} />
        </>
      );
      break;
    case 'table':
      inner = (
        <>
          {[-0.25, 0.25].map((k) => (
            <g key={k}>
              <rect x={w * k - 200} y={y0 - 380} width={400} height={350} rx={40} {...line} />
              <rect x={w * k - 200} y={d / 2 + 30} width={400} height={350} rx={40} {...line} />
            </g>
          ))}
        </>
      );
      break;
    case 'counter':
      inner = (
        <>
          <rect x={x0 + 250} y={y0 + 100} width={700} height={400} rx={50} {...line} />
          <circle cx={w / 2 - 450} cy={y0 + 180} r={110} {...line} />
          <circle cx={w / 2 - 200} cy={y0 + 180} r={110} {...line} />
          <circle cx={w / 2 - 450} cy={y0 + 420} r={110} {...line} />
          <circle cx={w / 2 - 200} cy={y0 + 420} r={110} {...line} />
        </>
      );
      break;
    case 'fridge':
    case 'washer':
      inner = def.symbol === 'washer'
        ? <circle cx={0} cy={0} r={Math.min(w, d) * 0.32} {...line} />
        : <line x1={x0} y1={d / 2 - 120} x2={w / 2} y2={d / 2 - 120} {...line} />;
      break;
    case 'toilet':
      inner = (
        <>
          <rect x={x0} y={y0} width={w} height={180} {...line} />
          <ellipse cx={0} cy={y0 + 180 + (d - 180) / 2} rx={w / 2 - 20} ry={(d - 180) / 2 - 10} {...line} />
        </>
      );
      break;
    case 'basin':
      inner = <ellipse cx={0} cy={40} rx={w / 2 - 80} ry={d / 2 - 90} {...line} />;
      break;
    case 'shower':
      inner = (
        <>
          <line x1={x0} y1={y0} x2={w / 2} y2={d / 2} {...line} />
          <line x1={w / 2} y1={y0} x2={x0} y2={d / 2} {...line} />
          <circle cx={0} cy={0} r={50} {...line} />
        </>
      );
      break;
    case 'bathtub':
      inner = <rect x={x0 + 80} y={y0 + 80} width={w - 160} height={d - 160} rx={200} {...line} />;
      break;
    case 'wardrobe':
    case 'shoes':
      inner = (
        <>
          <line x1={x0} y1={0} x2={w / 2} y2={0} {...line} strokeDasharray={`${6 * px} ${4 * px}`} />
          {Array.from({ length: Math.max(1, Math.round(w / 600)) - 1 }, (_, i) => {
            const x = x0 + (w / Math.round(w / 600)) * (i + 1);
            return <line key={i} x1={x} y1={y0} x2={x} y2={d / 2} {...line} />;
          })}
        </>
      );
      break;
    case 'desk':
      inner = <rect x={-250} y={d / 2 + 50} width={500} height={450} rx={80} {...line} />;
      break;
    case 'tv':
      inner = <rect x={-w * 0.35} y={y0 + 40} width={w * 0.7} height={60} fill={stroke} />;
      break;
  }

  return (
    <g transform={`translate(${item.x} ${item.y}) rotate(${item.rotation})`} opacity={ghost ? 0.6 : 1}>
      {base}
      {inner}
    </g>
  );
}
