import { useMemo } from 'react';
import { useEditor } from '../state/editorStore';
import { formatM2, formatPyeong, summarizeArea } from '../domain/area';

export function AreaBar({ className = '' }: { className?: string }) {
  const rooms = useEditor((s) => s.plan.rooms);
  const sum = useMemo(() => summarizeArea({ rooms }), [rooms]);
  return (
    <div className={`area-bar ${className}`}>
      <span className="area-main">
        실내 <strong>{formatPyeong(sum.floorPyeong)}</strong>
        <span className="area-sub">{formatM2(sum.floorM2)}</span>
      </span>
      {sum.outdoorM2 > 0 && (
        <span className="area-sub">데크 {formatM2(sum.outdoorM2)}</span>
      )}
      <span className="area-sub">방 {rooms.length}개</span>
    </div>
  );
}
