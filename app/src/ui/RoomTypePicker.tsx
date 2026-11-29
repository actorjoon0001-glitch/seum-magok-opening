import { ROOM_TYPES } from '../domain/catalog/rooms';
import type { RoomType } from '../domain/types';

interface Props {
  value: RoomType;
  onChange: (t: RoomType) => void;
}

export function RoomTypePicker({ value, onChange }: Props) {
  return (
    <div className="type-grid" role="radiogroup" aria-label="방 종류">
      {ROOM_TYPES.map((d) => (
        <button
          key={d.type}
          role="radio"
          aria-checked={value === d.type}
          className={`type-chip ${value === d.type ? 'active' : ''}`}
          onClick={() => onChange(d.type)}
        >
          <span className="type-swatch" style={{ background: d.fill }} />
          {d.label}
        </button>
      ))}
    </div>
  );
}
