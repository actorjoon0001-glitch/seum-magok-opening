import { useEffect, useState } from 'react';
import { useEditor } from '../state/editorStore';
import { roofTypeLabel, wallMaterialLabel } from '../domain/catalog/exterior';
import { formatM2, formatPyeong, m2ToPyeong, roomAreaM2 } from '../domain/area';
import type { Room } from '../domain/types';
import { NumberField } from './NumberField';
import { RoomTypePicker } from './RoomTypePicker';

export function PropertiesPanel() {
  const plan = useEditor((s) => s.plan);
  const selectedId = useEditor((s) => s.selectedId);
  const tool = useEditor((s) => s.tool);
  const room = plan.rooms.find((r) => r.id === selectedId);

  return (
    <aside className="panel">
      {tool === 'room' ? <RoomToolPanel /> : room ? <RoomProperties room={room} /> : <ExteriorSummary />}
    </aside>
  );
}

function RoomToolPanel() {
  const drawRoomType = useEditor((s) => s.drawRoomType);
  const setDrawRoomType = useEditor((s) => s.setDrawRoomType);
  return (
    <section>
      <h3 className="panel-title">방 그리기</h3>
      <p className="panel-hint top">종류를 고른 뒤 도면에서 대각선으로 끌어 그리세요. 100mm 격자에 맞춰집니다.</p>
      <RoomTypePicker value={drawRoomType} onChange={setDrawRoomType} />
    </section>
  );
}

function RoomProperties({ room }: { room: Room }) {
  const updateRoom = useEditor((s) => s.updateRoom);
  const deleteSelected = useEditor((s) => s.deleteSelected);
  const [name, setName] = useState(room.name);
  useEffect(() => setName(room.name), [room.name, room.id]);
  const area = roomAreaM2(room);

  const commitName = () => {
    if (name !== room.name && !updateRoom(room.id, { name: name.trim() })) setName(room.name);
  };

  return (
    <section>
      <div className="panel-head">
        <input
          className="name-input"
          value={name}
          aria-label="방 이름"
          onChange={(e) => setName(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        />
        <button className="btn-danger" onClick={deleteSelected} title="삭제 (Delete)">삭제</button>
      </div>

      <div className="area-chip">
        {formatM2(area)} · {formatPyeong(m2ToPyeong(area))}
      </div>

      <div className="field-grid">
        <NumberField label="가로" value={room.w} onCommit={(w) => updateRoom(room.id, { w })} />
        <NumberField label="세로" value={room.h} onCommit={(h) => updateRoom(room.id, { h })} />
        <NumberField label="X" value={room.x} onCommit={(x) => updateRoom(room.id, { x })} />
        <NumberField label="Y" value={room.y} onCommit={(y) => updateRoom(room.id, { y })} />
      </div>

      <h4 className="panel-sub">종류</h4>
      <RoomTypePicker value={room.type} onChange={(type) => updateRoom(room.id, { type })} />
    </section>
  );
}

function ExteriorSummary() {
  const exterior = useEditor((s) => s.plan.exterior);
  return (
    <section>
      <h3 className="panel-title">외장 · 지붕</h3>
      <dl className="prop-list">
        <dt>외장재</dt>
        <dd>{wallMaterialLabel(exterior.wallMaterial)}</dd>
        <dt>지붕</dt>
        <dd>{roofTypeLabel(exterior.roof.type)}</dd>
      </dl>
      <p className="panel-hint">도면에서 방을 누르면 속성이 표시됩니다.</p>
    </section>
  );
}
