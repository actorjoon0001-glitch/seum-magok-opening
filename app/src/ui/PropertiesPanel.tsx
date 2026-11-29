import { useEditor } from '../state/editorStore';
import { roomTypeDef } from '../domain/catalog/rooms';
import { roofTypeLabel, wallMaterialLabel } from '../domain/catalog/exterior';
import { formatM2, formatPyeong, m2ToPyeong, roomAreaM2 } from '../domain/area';

export function PropertiesPanel() {
  const plan = useEditor((s) => s.plan);
  const selectedId = useEditor((s) => s.selectedId);
  const room = plan.rooms.find((r) => r.id === selectedId);

  return (
    <aside className="panel">
      {room ? (
        <section>
          <h3 className="panel-title">{room.name}</h3>
          <dl className="prop-list">
            <dt>종류</dt>
            <dd>{roomTypeDef(room.type).label}</dd>
            <dt>가로</dt>
            <dd>{room.w.toLocaleString()} mm</dd>
            <dt>세로</dt>
            <dd>{room.h.toLocaleString()} mm</dd>
            <dt>면적</dt>
            <dd>
              {formatM2(roomAreaM2(room))} · {formatPyeong(m2ToPyeong(roomAreaM2(room)))}
            </dd>
          </dl>
        </section>
      ) : (
        <section>
          <h3 className="panel-title">외장 · 지붕</h3>
          <dl className="prop-list">
            <dt>외장재</dt>
            <dd>{wallMaterialLabel(plan.exterior.wallMaterial)}</dd>
            <dt>지붕</dt>
            <dd>{roofTypeLabel(plan.exterior.roof.type)}</dd>
          </dl>
          <p className="panel-hint">도면에서 방을 누르면 속성이 표시됩니다.</p>
        </section>
      )}
    </aside>
  );
}
