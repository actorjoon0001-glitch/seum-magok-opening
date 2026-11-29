import { useCallback, useRef, useState } from 'react';
import type { Furniture, Id, Opening, Rect } from '../domain/types';
import { checkPlacement, drawRect, moveRect, resizeRect, type Handle } from '../domain/rooms';
import { checkOpening, fitOffset, nearestWall } from '../domain/openings';
import { FURNITURE_SNAP } from '../domain/furniture';
import { snap } from '../domain/geometry';
import type { Wall } from '../domain/walls';
import { useEditor } from '../state/editorStore';

type Gesture =
  | { kind: 'room-move'; pointerId: number; id: Id; orig: Rect; sx: number; sy: number; cx: number; cy: number; active: boolean }
  | { kind: 'room-resize'; pointerId: number; id: Id; orig: Rect; handle: Handle }
  | { kind: 'room-draw'; pointerId: number; sx: number; sy: number }
  | { kind: 'opening-move'; pointerId: number; orig: Opening; cx: number; cy: number; active: boolean }
  | { kind: 'furniture-move'; pointerId: number; orig: Furniture; sx: number; sy: number; cx: number; cy: number; active: boolean };

export type Preview =
  | { type: 'rect'; rect: Rect; valid: boolean; id?: Id }
  | { type: 'opening'; opening: Opening; valid: boolean }
  | { type: 'furniture'; item: Furniture };

/** 화면 px — 이보다 짧게 움직이면 클릭(선택)으로 본다 */
const MOVE_THRESHOLD_PX = 4;

export function useCanvasGestures(
  toWorld: (e: React.PointerEvent) => [number, number],
  capture: (pointerId: number) => void,
  walls: Wall[],
  pxPerMm: () => number,
) {
  const gesture = useRef<Gesture | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const previewRef = useRef<Preview | null>(null);
  const show = (p: Preview | null) => {
    previewRef.current = p;
    setPreview(p);
  };
  const wallsRef = useRef(walls);
  wallsRef.current = walls;

  const rectPreview = (rect: Rect, id?: Id): Preview => ({
    type: 'rect', rect, id, valid: checkPlacement(useEditor.getState().plan.rooms, rect, id).ok,
  });

  const startRoomMove = useCallback((e: React.PointerEvent, id: Id) => {
    const room = useEditor.getState().plan.rooms.find((r) => r.id === id);
    if (!room) return;
    const [x, y] = toWorld(e);
    capture(e.pointerId);
    gesture.current = { kind: 'room-move', pointerId: e.pointerId, id, orig: { x: room.x, y: room.y, w: room.w, h: room.h }, sx: x, sy: y, cx: e.clientX, cy: e.clientY, active: false };
  }, [toWorld, capture]);

  const startRoomResize = useCallback((e: React.PointerEvent, id: Id, handle: Handle) => {
    const room = useEditor.getState().plan.rooms.find((r) => r.id === id);
    if (!room) return;
    capture(e.pointerId);
    const orig = { x: room.x, y: room.y, w: room.w, h: room.h };
    gesture.current = { kind: 'room-resize', pointerId: e.pointerId, id, handle, orig };
    show(rectPreview(orig, id));
  }, [capture]);

  const startRoomDraw = useCallback((e: React.PointerEvent) => {
    const [x, y] = toWorld(e);
    capture(e.pointerId);
    gesture.current = { kind: 'room-draw', pointerId: e.pointerId, sx: x, sy: y };
    show(null);
  }, [toWorld, capture]);

  const startOpeningMove = useCallback((e: React.PointerEvent, o: Opening) => {
    capture(e.pointerId);
    gesture.current = { kind: 'opening-move', pointerId: e.pointerId, orig: o, cx: e.clientX, cy: e.clientY, active: false };
  }, [capture]);

  const startFurnitureMove = useCallback((e: React.PointerEvent, f: Furniture) => {
    const [x, y] = toWorld(e);
    capture(e.pointerId);
    gesture.current = { kind: 'furniture-move', pointerId: e.pointerId, orig: f, sx: x, sy: y, cx: e.clientX, cy: e.clientY, active: false };
  }, [toWorld, capture]);

  const onMove = useCallback((e: React.PointerEvent): boolean => {
    const g = gesture.current;
    if (!g || g.pointerId !== e.pointerId) return false;
    const state = useEditor.getState();
    const grid = state.plan.settings.grid;
    const [x, y] = toWorld(e);
    if ('active' in g && !g.active) {
      if (Math.hypot(e.clientX - g.cx, e.clientY - g.cy) < MOVE_THRESHOLD_PX) return true;
      g.active = true;
    }
    switch (g.kind) {
      case 'room-move':
        show(rectPreview(moveRect(g.orig, x - g.sx, y - g.sy, grid), g.id));
        break;
      case 'room-resize':
        show(rectPreview(resizeRect(g.orig, g.handle, x, y, grid), g.id));
        break;
      case 'room-draw':
        show(rectPreview(drawRect(g.sx, g.sy, x, y, grid)));
        break;
      case 'opening-move': {
        const hit = nearestWall(wallsRef.current, x, y, 40 / pxPerMm());
        if (!hit) break;
        const offset = fitOffset(hit.wall, hit.offset, g.orig.width);
        if (offset === null) break;
        const opening = { ...g.orig, axis: hit.wall.axis, line: hit.wall.line, offset };
        show({ type: 'opening', opening, valid: checkOpening(state.plan, opening, wallsRef.current).ok });
        break;
      }
      case 'furniture-move':
        show({
          type: 'furniture',
          item: { ...g.orig, x: g.orig.x + snap(x - g.sx, FURNITURE_SNAP), y: g.orig.y + snap(y - g.sy, FURNITURE_SNAP) },
        });
        break;
    }
    return true;
  }, [toWorld, pxPerMm]);

  const onUp = useCallback((e: React.PointerEvent): boolean => {
    const g = gesture.current;
    if (!g || g.pointerId !== e.pointerId) return false;
    gesture.current = null;
    const p = previewRef.current;
    show(null);
    if (!p) return true;
    const store = useEditor.getState();
    if (g.kind === 'room-draw' && p.type === 'rect') {
      if (p.rect.w > 0 && p.rect.h > 0) store.addRoomAt(p.rect);
    } else if ((g.kind === 'room-move' || g.kind === 'room-resize') && p.type === 'rect') {
      const o = g.orig;
      const r = p.rect;
      if (r.x !== o.x || r.y !== o.y || r.w !== o.w || r.h !== o.h) store.updateRoom(g.id, r);
    } else if (g.kind === 'opening-move' && p.type === 'opening') {
      const { axis, line, offset } = p.opening;
      if (axis !== g.orig.axis || line !== g.orig.line || offset !== g.orig.offset) store.updateOpening(g.orig.id, { axis, line, offset });
    } else if (g.kind === 'furniture-move' && p.type === 'furniture') {
      if (p.item.x !== g.orig.x || p.item.y !== g.orig.y) store.moveFurniture(g.orig.id, p.item.x, p.item.y);
    }
    return true;
  }, []);

  const cancel = useCallback(() => {
    gesture.current = null;
    show(null);
  }, []);

  return {
    preview, onMove, onUp, cancel,
    startRoomMove, startRoomResize, startRoomDraw, startOpeningMove, startFurnitureMove,
    isActive: () => gesture.current !== null,
  };
}
