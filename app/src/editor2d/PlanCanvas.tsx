import { useMemo, useRef } from 'react';
import { useEditor } from '../state/editorStore';
import { boundsOf } from '../domain/geometry';
import { roomTypeDef } from '../domain/catalog/rooms';
import { formatM2, roomAreaM2 } from '../domain/area';
import { usePanZoom } from './usePanZoom';
import './planCanvas.css';

export function PlanCanvas() {
  const plan = useEditor((s) => s.plan);
  const selectedId = useEditor((s) => s.selectedId);
  const select = useEditor((s) => s.select);
  const containerRef = useRef<HTMLDivElement>(null);
  const bounds = useMemo(() => boundsOf(plan.rooms), [plan.rooms]);
  const { viewport: v, size, fit, zoomBy, wasDrag, handlers } = usePanZoom(containerRef, bounds);

  // SVG viewBox를 도면 mm 좌표로 직접 사용
  const viewBox = `${v.originX} ${v.originY} ${size.width / v.scale || 1} ${size.height / v.scale || 1}`;
  const px = 1 / v.scale; // 화면 1px 에 해당하는 mm

  return (
    <div className="plan-canvas" ref={containerRef}>
      <svg
        className="plan-svg"
        viewBox={viewBox}
        {...handlers}
        onClick={(e) => {
          if (!wasDrag() && e.target === e.currentTarget) select(null);
        }}
      >
        <defs>
          <pattern id="grid-minor" width={100} height={100} patternUnits="userSpaceOnUse">
            <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#e3e7ec" strokeWidth={px} />
          </pattern>
          <pattern id="grid-major" width={1000} height={1000} patternUnits="userSpaceOnUse">
            <rect width={1000} height={1000} fill={v.scale > 0.04 ? 'url(#grid-minor)' : 'none'} />
            <path d="M 1000 0 L 0 0 0 1000" fill="none" stroke="#cfd5dc" strokeWidth={px} />
          </pattern>
        </defs>
        <rect
          x={v.originX}
          y={v.originY}
          width={size.width * px}
          height={size.height * px}
          fill="url(#grid-major)"
          pointerEvents="none"
        />

        {plan.rooms.map((r) => {
          const def = roomTypeDef(r.type);
          const selected = r.id === selectedId;
          const fontSize = Math.min(14 * px, r.w / 6, r.h / 4);
          return (
            <g
              key={r.id}
              className="room"
              onClick={(e) => {
                e.stopPropagation();
                if (!wasDrag()) select(r.id);
              }}
            >
              <rect
                x={r.x}
                y={r.y}
                width={r.w}
                height={r.h}
                fill={def.fill}
                stroke={selected ? 'var(--brand)' : '#8a94a1'}
                strokeWidth={(selected ? 3 : 1.25) * px}
                strokeDasharray={r.type === 'deck' ? `${6 * px} ${4 * px}` : undefined}
              />
              <text
                x={r.x + r.w / 2}
                y={r.y + r.h / 2}
                fontSize={fontSize}
                textAnchor="middle"
                className="room-label"
              >
                <tspan x={r.x + r.w / 2} dy={-fontSize * 0.2}>{r.name}</tspan>
                <tspan x={r.x + r.w / 2} dy={fontSize * 1.25} className="room-area">
                  {formatM2(roomAreaM2(r))}
                </tspan>
              </text>
            </g>
          );
        })}
      </svg>

      <div className="canvas-controls">
        <button onClick={() => zoomBy(1.25)} aria-label="확대">＋</button>
        <button onClick={() => zoomBy(0.8)} aria-label="축소">－</button>
        <button onClick={fit} aria-label="화면 맞춤">⤢</button>
      </div>
      <div className="canvas-scale">1칸 = 100mm · 굵은 칸 = 1m</div>
    </div>
  );
}
