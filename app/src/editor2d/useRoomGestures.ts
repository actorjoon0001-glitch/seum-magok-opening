import { useCallback, useRef, useState } from 'react';
import type { Id, Rect } from '../domain/types';
import { checkPlacement, drawRect, moveRect, resizeRect, type Handle } from '../domain/rooms';
import { useEditor } from '../state/editorStore';

type Gesture =
  | { kind: 'move'; pointerId: number; id: Id; orig: Rect; startX: number; startY: number; startSx: number; startSy: number; active: boolean }
  | { kind: 'resize'; pointerId: number; id: Id; orig: Rect; handle: Handle }
  | { kind: 'draw'; pointerId: number; startX: number; startY: number };

export interface Preview {
  rect: Rect;
  valid: boolean;
  /** 이동·크기 조절 중인 방 id (그리기면 없음) */
  id?: Id;
}

/** 화면 px 기준 드래그 시작 거리 — 이보다 짧으면 클릭(선택)으로 본다 */
const MOVE_THRESHOLD_PX = 4;

/**
 * 방 이동·크기 조절·새로 그리기 제스처.
 * toWorld: 포인터 이벤트 → 도면 mm 좌표
 */
export function useRoomGestures(toWorld: (e: React.PointerEvent) => [number, number], capture: (pointerId: number) => void) {
  const gesture = useRef<Gesture | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);

  const evaluate = (rect: Rect, id?: Id): Preview => {
    const rooms = useEditor.getState().plan.rooms;
    return { rect, id, valid: checkPlacement(rooms, rect, id).ok };
  };

  const startMove = useCallback(
    (e: React.PointerEvent, id: Id) => {
      const room = useEditor.getState().plan.rooms.find((r) => r.id === id);
      if (!room) return;
      const [x, y] = toWorld(e);
      capture(e.pointerId);
      gesture.current = {
        kind: 'move', pointerId: e.pointerId, id, orig: { x: room.x, y: room.y, w: room.w, h: room.h },
        startX: x, startY: y, startSx: e.clientX, startSy: e.clientY, active: false,
      };
    },
    [toWorld, capture],
  );

  const startResize = useCallback(
    (e: React.PointerEvent, id: Id, handle: Handle) => {
      const room = useEditor.getState().plan.rooms.find((r) => r.id === id);
      if (!room) return;
      capture(e.pointerId);
      gesture.current = { kind: 'resize', pointerId: e.pointerId, id, handle, orig: { x: room.x, y: room.y, w: room.w, h: room.h } };
      setPreview(evaluate(gesture.current.orig, id));
    },
    [capture],
  );

  const startDraw = useCallback(
    (e: React.PointerEvent) => {
      const [x, y] = toWorld(e);
      capture(e.pointerId);
      gesture.current = { kind: 'draw', pointerId: e.pointerId, startX: x, startY: y };
      setPreview(null);
    },
    [toWorld, capture],
  );

  /** 제스처가 처리했으면 true */
  const onMove = useCallback(
    (e: React.PointerEvent): boolean => {
      const g = gesture.current;
      if (!g || g.pointerId !== e.pointerId) return false;
      const grid = useEditor.getState().plan.settings.grid;
      const [x, y] = toWorld(e);
      if (g.kind === 'move') {
        if (!g.active && Math.hypot(e.clientX - g.startSx, e.clientY - g.startSy) < MOVE_THRESHOLD_PX) return true;
        g.active = true;
        setPreview(evaluate(moveRect(g.orig, x - g.startX, y - g.startY, grid), g.id));
      } else if (g.kind === 'resize') {
        setPreview(evaluate(resizeRect(g.orig, g.handle, x, y, grid), g.id));
      } else {
        setPreview(evaluate(drawRect(g.startX, g.startY, x, y, grid)));
      }
      return true;
    },
    [toWorld],
  );

  const onUp = useCallback(
    (e: React.PointerEvent): boolean => {
      const g = gesture.current;
      if (!g || g.pointerId !== e.pointerId) return false;
      gesture.current = null;
      const p = preview;
      setPreview(null);
      if (!p) return true;
      const store = useEditor.getState();
      if (g.kind === 'draw') {
        if (p.rect.w > 0 && p.rect.h > 0) store.addRoomAt(p.rect);
      } else {
        const changed = p.rect.x !== g.orig.x || p.rect.y !== g.orig.y || p.rect.w !== g.orig.w || p.rect.h !== g.orig.h;
        if (changed) store.updateRoom(g.id, p.rect);
      }
      return true;
    },
    [preview],
  );

  const cancel = useCallback(() => {
    gesture.current = null;
    setPreview(null);
  }, []);

  return { preview, startMove, startResize, startDraw, onMove, onUp, cancel, isActive: () => gesture.current !== null };
}
