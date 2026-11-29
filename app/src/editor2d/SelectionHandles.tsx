import type { Rect } from '../domain/types';
import { HANDLES, type Handle } from '../domain/rooms';

const isCoarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
/** 화면 px 기준 핸들 크기 (터치는 크게) */
const HANDLE_PX = isCoarse ? 18 : 11;

const CURSOR: Record<Handle, string> = {
  n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize',
  ne: 'nesw-resize', sw: 'nesw-resize', nw: 'nwse-resize', se: 'nwse-resize',
};

function handlePos(r: Rect, h: Handle): [number, number] {
  const x = h.includes('w') ? r.x : h.includes('e') ? r.x + r.w : r.x + r.w / 2;
  const y = h.includes('n') ? r.y : h.includes('s') ? r.y + r.h : r.y + r.h / 2;
  return [x, y];
}

interface Props {
  rect: Rect;
  px: number;
  onHandleDown: (e: React.PointerEvent, handle: Handle) => void;
}

export function SelectionHandles({ rect, px, onHandleDown }: Props) {
  const s = HANDLE_PX * px;
  return (
    <g className="handles">
      {HANDLES.map((h) => {
        const [x, y] = handlePos(rect, h);
        return (
          <rect
            key={h}
            data-handle={h}
            x={x - s / 2}
            y={y - s / 2}
            width={s}
            height={s}
            rx={2 * px}
            fill="#fff"
            stroke="var(--brand)"
            strokeWidth={2 * px}
            style={{ cursor: CURSOR[h] }}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              onHandleDown(e, h);
            }}
          />
        );
      })}
    </g>
  );
}
