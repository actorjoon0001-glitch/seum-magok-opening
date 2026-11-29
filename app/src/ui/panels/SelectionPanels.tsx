import { useEffect, useState } from 'react';
import { useEditor } from '../../state/editorStore';
import type { Furniture, Opening, Room } from '../../domain/types';
import type { Wall } from '../../domain/walls';
import { formatM2, formatPyeong, m2ToPyeong, roomAreaM2 } from '../../domain/area';
import { openingDef, openingTypesOf } from '../../domain/catalog/openings';
import { furnitureDef } from '../../domain/catalog/furniture';
import { NumberField } from '../NumberField';
import { RoomTypePicker } from '../RoomTypePicker';
import { ChipGroup } from '../ChipGroup';

function PanelHead({ title, onDelete }: { title: React.ReactNode; onDelete?: () => void }) {
  return (
    <div className="panel-head">
      <div className="panel-head-title">{title}</div>
      {onDelete && <button className="btn-danger" onClick={onDelete} title="삭제 (Delete)">삭제</button>}
    </div>
  );
}

export function RoomPanel({ room }: { room: Room }) {
  const updateRoom = useEditor((s) => s.updateRoom);
  const deleteSelected = useEditor((s) => s.deleteSelected);
  const furnish = useEditor((s) => s.furnishSelectedRoom);
  const [name, setName] = useState(room.name);
  useEffect(() => setName(room.name), [room.name, room.id]);
  const area = roomAreaM2(room);
  const commitName = () => {
    if (name !== room.name && !updateRoom(room.id, { name: name.trim() })) setName(room.name);
  };
  return (
    <section>
      <PanelHead
        onDelete={deleteSelected}
        title={
          <input
            className="name-input"
            value={name}
            aria-label="방 이름"
            onChange={(e) => setName(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          />
        }
      />
      <div className="area-chip">{formatM2(area)} · {formatPyeong(m2ToPyeong(area))}</div>
      <div className="field-grid">
        <NumberField label="가로" value={room.w} onCommit={(w) => updateRoom(room.id, { w })} />
        <NumberField label="세로" value={room.h} onCommit={(h) => updateRoom(room.id, { h })} />
        <NumberField label="X" value={room.x} onCommit={(x) => updateRoom(room.id, { x })} />
        <NumberField label="Y" value={room.y} onCommit={(y) => updateRoom(room.id, { y })} />
      </div>
      <button className="btn-block" onClick={furnish}>🛋 기본 가구 넣기</button>
      <h4 className="panel-sub">종류</h4>
      <RoomTypePicker value={room.type} onChange={(type) => updateRoom(room.id, { type })} />
    </section>
  );
}

const WALL_LABEL = { exterior: '외벽', interior: '내벽 (칸막이)', open: '열린 벽 (오픈형)' };

export function WallPanel({ wall }: { wall: Wall }) {
  const toggle = useEditor((s) => s.toggleWall);
  const plan = useEditor((s) => s.plan);
  const names = wall.rooms.map((id) => plan.rooms.find((r) => r.id === id)?.name).filter(Boolean).join(' · ');
  return (
    <section>
      <PanelHead title={<h3 className="panel-title">{WALL_LABEL[wall.kind]}</h3>} />
      <dl className="prop-list">
        <dt>길이</dt>
        <dd>{(wall.end - wall.start).toLocaleString()} mm</dd>
        <dt>두께</dt>
        <dd>{wall.kind === 'open' ? '—' : `${wall.thickness} mm`}</dd>
        <dt>접한 방</dt>
        <dd>{names}</dd>
      </dl>
      {wall.kind === 'interior' && <button className="btn-block primary" onClick={() => toggle(wall)}>벽 열기 (오픈형으로)</button>}
      {wall.kind === 'open' && <button className="btn-block" onClick={() => toggle(wall)}>벽 다시 세우기</button>}
      {wall.kind === 'exterior' && <p className="panel-hint">외벽은 방 배치로 정해집니다. 창·문 도구로 개구부를 낼 수 있습니다.</p>}
    </section>
  );
}

export function OpeningPanel({ opening: o }: { opening: Opening }) {
  const update = useEditor((s) => s.updateOpening);
  const deleteSelected = useEditor((s) => s.deleteSelected);
  const def = openingDef(o.subtype);
  const options = openingTypesOf(o.kind).map((d) => ({ value: d.subtype, label: d.label }));
  const changeType = (subtype: string) => {
    const d = openingDef(subtype);
    update(o.id, {
      subtype, width: d.width, height: d.height, sill: d.sill,
      ...(d.symbol === 'swing' ? { hinge: o.hinge ?? 'start', swing: o.swing ?? 1 } : {}),
    });
  };
  return (
    <section>
      <PanelHead title={<h3 className="panel-title">{def.label}</h3>} onDelete={deleteSelected} />
      <div className="field-grid">
        <NumberField label="폭" value={o.width} step={50} onCommit={(width) => update(o.id, { width })} />
        <NumberField label="높이" value={o.height} step={50} onCommit={(height) => update(o.id, { height })} />
        {o.kind === 'window' && <NumberField label="창대 높이" value={o.sill} step={50} onCommit={(sill) => update(o.id, { sill })} />}
      </div>
      {(def.symbol === 'swing' || def.symbol === 'double') && (
        <div className="btn-row">
          {def.symbol === 'swing' && (
            <button className="btn-ghost" onClick={() => update(o.id, { hinge: o.hinge === 'end' ? 'start' : 'end' })}>⇆ 경첩 위치</button>
          )}
          <button className="btn-ghost" onClick={() => update(o.id, { swing: o.swing === -1 ? 1 : -1 })}>⇅ 여는 쪽</button>
        </div>
      )}
      <h4 className="panel-sub">종류</h4>
      <ChipGroup options={options} value={o.subtype} onChange={changeType} label="종류" columns={2} />
    </section>
  );
}

export function FurniturePanel({ item }: { item: Furniture }) {
  const rotate = useEditor((s) => s.rotateFurniture);
  const deleteSelected = useEditor((s) => s.deleteSelected);
  const def = furnitureDef(item.kind);
  return (
    <section>
      <PanelHead title={<h3 className="panel-title">{def.label}</h3>} onDelete={deleteSelected} />
      <dl className="prop-list">
        <dt>크기</dt>
        <dd>{def.w.toLocaleString()} × {def.d.toLocaleString()} mm</dd>
        <dt>방향</dt>
        <dd>{item.rotation}°</dd>
      </dl>
      <div className="btn-row">
        <button className="btn-ghost" onClick={() => rotate(item.id, -90)}>↺ 왼쪽 90°</button>
        <button className="btn-ghost" onClick={() => rotate(item.id, 90)}>↻ 오른쪽 90°</button>
      </div>
      <p className="panel-hint">끌어서 옮기세요. 단축키 [ ] 로도 회전합니다.</p>
    </section>
  );
}
