import { memo, useMemo } from 'react';
import type { Plan } from '../domain/types';
import { boundsOf } from '../domain/geometry';
import { roomTypeDef } from '../domain/catalog/rooms';
import { buildWalls, wallRect } from '../domain/walls';
import { hostWall } from '../domain/openings';

/** 카드용 작은 평면도 (SVG) */
export const PlanThumbnail = memo(function PlanThumbnail({ plan }: { plan: Plan }) {
  const { walls, b } = useMemo(() => ({ walls: buildWalls(plan), b: boundsOf(plan.rooms) }), [plan]);
  if (!b) return <div className="thumb-empty">빈 도면</div>;
  const pad = 600;
  return (
    <svg className="plan-thumb" viewBox={`${b.x - pad} ${b.y - pad} ${b.w + pad * 2} ${b.h + pad * 2}`} role="img" aria-label={`${plan.name} 평면`}>
      {plan.rooms.map((r) => (
        <rect key={r.id} x={r.x} y={r.y} width={r.w} height={r.h} fill={roomTypeDef(r.type).fill} />
      ))}
      {walls.filter((w) => w.kind !== 'open').map((w) => {
        const r = wallRect(w);
        return <rect key={w.id} x={r.x} y={r.y} width={r.w} height={r.h} fill={w.kind === 'exterior' ? '#39424e' : '#7a838e'} />;
      })}
      {plan.openings.map((o) => {
        const t = (hostWall(walls, o)?.thickness ?? 200) + 10;
        return o.axis === 'h'
          ? <rect key={o.id} x={o.offset - o.width / 2} y={o.line - t / 2} width={o.width} height={t} fill={o.kind === 'window' ? '#cfe3f0' : '#fff'} />
          : <rect key={o.id} x={o.line - t / 2} y={o.offset - o.width / 2} width={t} height={o.width} fill={o.kind === 'window' ? '#cfe3f0' : '#fff'} />;
      })}
    </svg>
  );
});
