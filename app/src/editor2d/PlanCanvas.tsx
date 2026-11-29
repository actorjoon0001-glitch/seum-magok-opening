import { useCallback, useMemo, useRef, useState } from 'react';
import { useEditor } from '../state/editorStore';
import { useWalls } from '../state/selection';
import { boundsOf } from '../domain/geometry';
import { checkOpening, fitOffset, makeOpening, nearestWall } from '../domain/openings';
import { footprint, makeFurniture } from '../domain/furniture';
import type { Furniture, Opening } from '../domain/types';
import { screenToWorld } from './viewport';
import { usePanZoom } from './usePanZoom';
import { useCanvasGestures } from './useCanvasGestures';
import { RoomShape } from './RoomShape';
import { SelectionHandles } from './SelectionHandles';
import { RectPreview } from './RectPreview';
import { WallsLayer } from './WallsLayer';
import { OpeningsLayer } from './OpeningsLayer';
import { OpeningSymbol } from './OpeningSymbol';
import { FurnitureLayer } from './FurnitureLayer';
import { FurnitureSymbol } from './FurnitureSymbol';
import { DimensionsLayer } from './DimensionsLayer';
import './planCanvas.css';

type Hover = { type: 'opening'; opening: Opening; valid: boolean } | { type: 'furniture'; item: Furniture } | null;

const HINTS: Record<string, string> = {
  room: '끌어서 방을 그리세요',
  window: '벽을 눌러 창을 놓으세요',
  door: '벽을 눌러 문을 놓으세요',
  furniture: '도면을 눌러 가구를 놓으세요',
};

export function PlanCanvas({ readOnly = false }: { readOnly?: boolean }) {
  const plan = useEditor((s) => s.plan);
  const selectedId = useEditor((s) => s.selectedId);
  const toolState = useEditor((s) => s.tool);
  const tool = readOnly ? 'select' : toolState;
  const select = useEditor((s) => s.select);
  const walls = useWalls();
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  // 치수선까지 보이도록 위·왼쪽 여유를 더해 화면 맞춤
  const bounds = useMemo(() => {
    const b = boundsOf(plan.rooms);
    return b && { x: b.x - 1400, y: b.y - 1600, w: b.w + 2000, h: b.h + 2200 };
  }, [plan.rooms]);
  const pz = usePanZoom(containerRef, bounds);
  const v = pz.viewport;
  const [hover, setHover] = useState<Hover>(null);

  const vRef = useRef(v);
  vRef.current = v;
  const toWorld = useCallback((e: React.PointerEvent | React.MouseEvent): [number, number] => {
    const rect = svgRef.current!.getBoundingClientRect();
    return screenToWorld(vRef.current, e.clientX - rect.left, e.clientY - rect.top);
  }, []);
  const capture = useCallback((pointerId: number) => svgRef.current?.setPointerCapture(pointerId), []);
  const g = useCanvasGestures(toWorld, capture, walls, () => vRef.current.scale);

  const px = 1 / v.scale;
  const W = (pz.size.width || 1) * px;
  const H = (pz.size.height || 1) * px;
  const selectedRoom = plan.rooms.find((r) => r.id === selectedId);
  const selectedItem = plan.furniture.find((f) => f.id === selectedId);

  /** 창·문·가구 도구: 포인터 위치에 놓일 모습 계산 */
  const computeHover = (e: React.PointerEvent): Hover => {
    const [x, y] = toWorld(e);
    const s = useEditor.getState();
    if (tool === 'window' || tool === 'door') {
      const hit = nearestWall(walls, x, y, 30 * px);
      if (!hit) return null;
      const subtype = tool === 'door' ? s.doorSubtype : s.windowSubtype;
      const probe = makeOpening(subtype, hit.wall, hit.offset, '__hover');
      const offset = fitOffset(hit.wall, hit.offset, probe.width);
      if (offset === null) return { type: 'opening', opening: { ...probe }, valid: false };
      const opening = { ...probe, offset };
      return { type: 'opening', opening, valid: checkOpening(s.plan, opening, walls).ok };
    }
    if (tool === 'furniture') return { type: 'furniture', item: makeFurniture(s.furnitureKind, x, y, 0, '__hover') };
    return null;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (g.isActive()) {
      g.cancel();
      pz.handlers.onPointerDown(e);
      return;
    }
    if (tool === 'room' && e.button === 0 && e.isPrimary) {
      g.startRoomDraw(e);
      return;
    }
    pz.handlers.onPointerDown(e);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (g.onMove(e)) return;
    pz.handlers.onPointerMove(e);
    if (e.pointerType === 'mouse' && e.buttons === 0 && tool !== 'select' && tool !== 'room') setHover(computeHover(e));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (g.onUp(e)) return;
    const wasDrag = pz.wasDrag();
    pz.handlers.onPointerUp(e);
    if (wasDrag) return;
    const s = useEditor.getState();
    if (tool === 'window' || tool === 'door') {
      const h = computeHover(e);
      const [x, y] = toWorld(e);
      const hit = nearestWall(walls, x, y, 30 * px);
      if (h?.type === 'opening' && hit) {
        s.placeOpening(hit.wall, h.opening.offset);
      } else {
        s.notify('벽 가까이를 눌러 주세요.', 'info');
      }
      setHover(null);
    } else if (tool === 'furniture') {
      const [x, y] = toWorld(e);
      s.placeFurniture(x, y);
      setHover(null);
    } else if (tool === 'select' && (e.target as Element).classList.contains('plan-bg')) {
      select(null);
    }
  };

  const selectable = tool === 'select' && !readOnly;
  const preview = g.preview;

  return (
    <div className={`plan-canvas tool-${tool}`} ref={containerRef} onPointerLeave={() => setHover(null)}>
      <svg
        ref={svgRef}
        className="plan-svg"
        viewBox={`${v.originX} ${v.originY} ${W} ${H}`}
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
          <pattern id="deck" width={150} height={150} patternUnits="userSpaceOnUse">
            <rect width={150} height={150} fill="#e3d3bc" />
            <path d="M 0 0 L 150 0" stroke="#c9b394" strokeWidth={14} />
          </pattern>
        </defs>
        <rect className="plan-bg" x={v.originX} y={v.originY} width={W} height={H} fill="url(#grid-major)" />

        {plan.rooms.map((r) => (
          <RoomShape
            key={r.id}
            room={r}
            px={px}
            ghost={preview?.type === 'rect' && preview.id === r.id}
            onPointerDown={
              selectable
                ? (e) => {
                    if (e.button !== 0 || !e.isPrimary) return;
                    e.stopPropagation();
                    select(r.id);
                    g.startRoomMove(e, r.id);
                  }
                : undefined
            }
          />
        ))}

        <WallsLayer
          walls={walls}
          px={px}
          selectedId={selectedId}
          onWallDown={
            selectable
              ? (e, w) => {
                  if (e.button !== 0 || !e.isPrimary) return;
                  e.stopPropagation();
                  select(w.id);
                }
              : undefined
          }
        />

        <FurnitureLayer
          items={plan.furniture}
          px={px}
          selectedId={selectedId}
          hiddenId={preview?.type === 'furniture' ? preview.item.id : undefined}
          onItemDown={
            selectable
              ? (e, f) => {
                  if (e.button !== 0 || !e.isPrimary) return;
                  e.stopPropagation();
                  select(f.id);
                  g.startFurnitureMove(e, f);
                }
              : undefined
          }
        />

        <OpeningsLayer
          openings={plan.openings}
          walls={walls}
          px={px}
          selectedId={selectedId}
          hiddenId={preview?.type === 'opening' ? preview.opening.id : undefined}
          onOpeningDown={
            selectable
              ? (e, o) => {
                  if (e.button !== 0 || !e.isPrimary) return;
                  e.stopPropagation();
                  select(o.id);
                  g.startOpeningMove(e, o);
                }
              : undefined
          }
        />

        <DimensionsLayer rooms={plan.rooms} px={px} focus={selectable && !preview ? selectedRoom : undefined} />

        {/* 선택 표시 */}
        {selectable && selectedRoom && !preview && (
          <>
            <rect
              x={selectedRoom.x} y={selectedRoom.y} width={selectedRoom.w} height={selectedRoom.h}
              fill="rgba(31,78,121,0.06)" stroke="var(--brand)" strokeWidth={2.5 * px} pointerEvents="none"
            />
            <SelectionHandles
              rect={selectedRoom}
              px={px}
              onHandleDown={(e, handle) => {
                e.stopPropagation();
                g.startRoomResize(e, selectedRoom.id, handle);
              }}
            />
          </>
        )}
        {selectable && selectedItem && !preview && (() => {
          const r = footprint(selectedItem);
          return <rect x={r.x - 4 * px} y={r.y - 4 * px} width={r.w + 8 * px} height={r.h + 8 * px} fill="none" stroke="var(--brand)" strokeWidth={1.5 * px} strokeDasharray={`${5 * px} ${3 * px}`} pointerEvents="none" />;
        })()}

        {/* 미리보기 */}
        {preview?.type === 'rect' && <RectPreview rect={preview.rect} valid={preview.valid} px={px} />}
        {preview?.type === 'opening' && (
          <g pointerEvents="none" opacity={0.9}>
            <OpeningSymbol opening={preview.opening} thickness={200} px={px} color={preview.valid ? '#1f4e79' : '#d64545'} />
          </g>
        )}
        {preview?.type === 'furniture' && <g pointerEvents="none"><FurnitureSymbol item={preview.item} px={px} selected ghost /></g>}
        {hover?.type === 'opening' && (
          <g pointerEvents="none" opacity={0.75}>
            <OpeningSymbol opening={hover.opening} thickness={200} px={px} color={hover.valid ? '#1f4e79' : '#d64545'} />
          </g>
        )}
        {hover?.type === 'furniture' && <g pointerEvents="none"><FurnitureSymbol item={hover.item} px={px} ghost /></g>}
      </svg>

      {!readOnly && HINTS[tool] && <div className="canvas-hint">{HINTS[tool]}</div>}

      <div className="canvas-controls">
        <button onClick={() => pz.zoomBy(1.25)} aria-label="확대">＋</button>
        <button onClick={() => pz.zoomBy(0.8)} aria-label="축소">－</button>
        <button onClick={pz.fit} aria-label="화면 맞춤">⤢</button>
      </div>
      <div className="canvas-scale">1칸 = 100mm · 굵은 칸 = 1m</div>
    </div>
  );
}
