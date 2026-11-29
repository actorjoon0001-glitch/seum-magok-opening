import { useEditor } from '../../state/editorStore';
import { openingTypesOf } from '../../domain/catalog/openings';
import { FURNITURE } from '../../domain/catalog/furniture';
import { RoomTypePicker } from '../RoomTypePicker';
import { ChipGroup } from '../ChipGroup';

export function RoomToolPanel() {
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

export function OpeningToolPanel({ kind }: { kind: 'window' | 'door' }) {
  const value = useEditor((s) => (kind === 'window' ? s.windowSubtype : s.doorSubtype));
  const set = useEditor((s) => (kind === 'window' ? s.setWindowSubtype : s.setDoorSubtype));
  const options = openingTypesOf(kind).map((d) => ({ value: d.subtype, label: d.label }));
  const def = openingTypesOf(kind).find((d) => d.subtype === value);
  return (
    <section>
      <h3 className="panel-title">{kind === 'window' ? '창 넣기' : '문 넣기'}</h3>
      <p className="panel-hint top">종류를 고르고 벽을 누르세요. 놓은 뒤 끌어서 위치를 옮길 수 있습니다.</p>
      <ChipGroup options={options} value={value} onChange={set} label="종류" columns={2} />
      {def && (
        <p className="panel-hint">
          기본 {def.width.toLocaleString()} × {def.height.toLocaleString()}mm{def.sill ? ` · 창대 ${def.sill.toLocaleString()}mm` : ''}
        </p>
      )}
    </section>
  );
}

const GROUPS = [...new Set(FURNITURE.map((f) => f.group))];

export function FurnitureToolPanel() {
  const value = useEditor((s) => s.furnitureKind);
  const set = useEditor((s) => s.setFurnitureKind);
  return (
    <section>
      <h3 className="panel-title">가구 놓기</h3>
      <p className="panel-hint top">가구를 고르고 도면을 누르세요. 방을 선택하면 "기본 가구 넣기"로 한 번에 놓을 수도 있습니다.</p>
      {GROUPS.map((g) => (
        <div key={g}>
          <h4 className="panel-sub">{g}</h4>
          <ChipGroup
            options={FURNITURE.filter((f) => f.group === g).map((f) => ({ value: f.kind, label: f.label }))}
            value={value}
            onChange={set}
            label={g}
            columns={2}
          />
        </div>
      ))}
    </section>
  );
}
