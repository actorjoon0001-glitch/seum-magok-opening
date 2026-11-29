import { useCallback, useMemo, useRef } from 'react';
import { useEditor } from '../state/editorStore';
import { boundsOf } from '../domain/geometry';
import { screenToWorld } from './viewport';
import { usePanZoom } from './usePanZoom';
import { useRoomGestures } from './useRoomGestures';
import { RoomShape } from './RoomShape';
import { SelectionHandles } from './SelectionHandles';
import { RectPreview } from './RectPreview';
import './planCanvas.css';

export function PlanCanvas() {
  const plan = useEditor((s) => s.plan);
  const selectedId = useEditor((s) => s.selectedId);
  const tool = useEditor((s) => s.tool);
  const select = useEditor((s) => s.select);
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const bounds = useMemo(() => boundsOf(plan.rooms), [plan.rooms]);
  const pz = usePanZoom(containerRef, bounds);
  const v = pz.viewport;

  // 제스처 콜백이 항상 최신 뷰포트를 쓰도록 ref 로 보관
  const vRef = useRef(v);
  vRef.current = v;
  const toWorld = useCallback((e: React.PointerEvent): [number, number] => {
    const rect = svgRef.current!.getBoundingClientRect();
    return screenToWorld(vRef.current, e.clientX - rect.left, e.clientY - rect.top);
  }, []);
  const capture = useCallback((pointerId: number) => svgRef.current?.setPointerCapture(pointerId), []);
  const g = useRoomGestures(toWorld, capture);

  const px = 1 / v.scale; // 화면 1px 에 해당하는 mm
  const viewBox = `${v.originX} ${v.originY} ${size(pz.size.width) * px} ${size(pz.size.height) * px}`;
  const selectedRoom = plan.rooms.find((r) => r.id === selectedId);

  const onPointerDown = (e: React.PointerEvent) => {
    if (g.isActive()) {
      // 두 번째 손가락: 그리기를 멈추고 화면 이동/확대로 넘김
      g.cancel();
      pz.handlers.onPointerDown(e);
      return;
    }
    if (tool === 'room' && e.button === 0 && e.isPrimary) {
      g.startDraw(e);
      return;
    }
    pz.handlers.onPointerDown(e);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!g.onMove(e)) pz.handlers.onPointerMove(e);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (g.onUp(e)) return;
    const wasDrag = pz.wasDrag();
    pz.handlers.onPointerUp(e);
    // 빈 곳을 탭하면 선택 해제
    if (!wasDrag && tool === 'select' && (e.target as Element).classList.contains('plan-bg')) select(null);
  };

  return (
    <div className={`plan-canvas tool-${tool}`} ref={containerRef}>
      <svg
        ref={svgRef}
        className="plan-svg"
        viewBox={viewBox}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={(e) => {
          g.cancel();
          pz.handlers.onPointerCancel(e);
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
          className="plan-bg"
          x={v.originX}
          y={v.originY}
          width={size(pz.size.width) * px}
          height={size(pz.size.height) * px}
          fill="url(#grid-major)"
        />

        {plan.rooms.map((r) => (
          <RoomShape
            key={r.id}
            room={r}
            px={px}
            selected={r.id === selectedId}
            ghost={g.preview?.id === r.id}
            onPointerDown={
              tool === 'select'
                ? (e) => {
                    if (e.button !== 0 || !e.isPrimary) return;
                    e.stopPropagation();
                    select(r.id);
                    g.startMove(e, r.id);
                  }
                : undefined
            }
          />
        ))}

        {g.preview && <RectPreview preview={g.preview} px={px} />}

        {tool === 'select' && selectedRoom && !g.preview && (
          <SelectionHandles
            rect={selectedRoom}
            px={px}
            onHandleDown={(e, handle) => {
              e.stopPropagation();
              g.startResize(e, selectedRoom.id, handle);
            }}
          />
        )}
      </svg>

      {tool === 'room' && <div className="canvas-hint">끌어서 방을 그리세요</div>}

      <div className="canvas-controls">
        <button onClick={() => pz.zoomBy(1.25)} aria-label="확대">＋</button>
        <button onClick={() => pz.zoomBy(0.8)} aria-label="축소">－</button>
        <button onClick={pz.fit} aria-label="화면 맞춤">⤢</button>
      </div>
      <div className="canvas-scale">1칸 = 100mm · 굵은 칸 = 1m</div>
    </div>
  );
}

function size(n: number) {
  return n || 1;
}
