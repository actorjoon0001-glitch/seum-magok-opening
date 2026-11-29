import { useCallback, useEffect, useRef, useState } from 'react';
import type { Rect } from '../domain/types';
import { fitRect, panBy, zoomAt, type Viewport } from './viewport';

/**
 * 마우스(휠·드래그)와 터치(한 손가락 이동, 두 손가락 핀치)로 뷰포트 조작.
 * 배경을 누른 포인터만 이동에 쓰이고, 객체 조작은 각 도구가 처리한다.
 */
const DRAG_THRESHOLD_PX = 4;

export function usePanZoom(containerRef: React.RefObject<HTMLElement>, fitTarget: Rect | null) {
  const [viewport, setViewport] = useState<Viewport>({ originX: -1000, originY: -1000, scale: 0.08 });
  const [size, setSize] = useState({ width: 0, height: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  /** 누른 뒤 일정 거리 이상 움직였는지 — 움직였으면 클릭(선택)으로 보지 않는다 */
  const dragged = useRef(false);
  const downAt = useRef<{ x: number; y: number } | null>(null);
  const fitted = useRef(false);
  /** 사용자가 직접 이동·확대했는지 — 안 했으면 크기가 바뀔 때 다시 맞춘다 */
  const userMoved = useRef(false);

  // 컨테이너 크기 추적
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef]);

  const fit = useCallback(() => {
    if (fitTarget && size.width > 0) setViewport(fitRect(fitTarget, size.width, size.height, 24));
  }, [fitTarget, size.width, size.height]);

  // 처음 크기가 잡히면 맞춤, 이후에도 사용자가 손대기 전에는 크기 변화에 맞춤
  useEffect(() => {
    if (size.width > 0 && fitTarget && (!fitted.current || !userMoved.current)) {
      fitted.current = true;
      fit();
    }
    // fitTarget 변화(방 편집)로는 다시 맞추지 않는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width, size.height]);

  // 휠 확대/축소 (passive: false 필요해서 직접 등록)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const factor = Math.exp(-e.deltaY * 0.0015);
      userMoved.current = true;
      setViewport((v) => zoomAt(v, e.clientX - rect.left, e.clientY - rect.top, factor));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [containerRef]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      dragged.current = false;
      downAt.current = { x: e.clientX, y: e.clientY };
    }
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const map = pointers.current;
      const prev = map.get(e.pointerId);
      if (!prev) return;
      const el = containerRef.current;
      if (!el) return;
      if (!dragged.current) {
        const d = downAt.current;
        if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < DRAG_THRESHOLD_PX && map.size === 1) return;
        dragged.current = true;
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
      }
      userMoved.current = true;
      if (map.size === 1) {
        setViewport((v) => panBy(v, e.clientX - prev.x, e.clientY - prev.y));
      } else if (map.size === 2) {
        const [a, b] = [...map.entries()];
        const other = a[0] === e.pointerId ? b[1] : a[1];
        const prevDist = Math.hypot(prev.x - other.x, prev.y - other.y);
        const nextDist = Math.hypot(e.clientX - other.x, e.clientY - other.y);
        const rect = el.getBoundingClientRect();
        const midX = (e.clientX + other.x) / 2 - rect.left;
        const midY = (e.clientY + other.y) / 2 - rect.top;
        const prevMidX = (prev.x + other.x) / 2 - rect.left;
        const prevMidY = (prev.y + other.y) / 2 - rect.top;
        setViewport((v) => {
          const panned = panBy(v, midX - prevMidX, midY - prevMidY);
          return prevDist > 0 ? zoomAt(panned, midX, midY, nextDist / prevDist) : panned;
        });
      }
      map.set(e.pointerId, { x: e.clientX, y: e.clientY });
    },
    [containerRef],
  );

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
  }, []);

  return {
    viewport,
    size,
    fit,
    /** 직전 포인터 동작이 드래그였으면 true (클릭 무시용) */
    wasDrag: () => dragged.current,
    zoomBy: (factor: number) => (userMoved.current = true) && setViewport((v) => zoomAt(v, size.width / 2, size.height / 2, factor)),
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
  };
}
