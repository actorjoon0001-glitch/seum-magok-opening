import { ROOM_TYPES } from '../domain/catalog/rooms';
import type { RoomType } from '../domain/types';
import { ChipGroup } from './ChipGroup';

const OPTIONS = ROOM_TYPES.map((d) => ({ value: d.type, label: d.label, swatch: d.fill }));

export function RoomTypePicker({ value, onChange }: { value: RoomType; onChange: (t: RoomType) => void }) {
  return <ChipGroup options={OPTIONS} value={value} onChange={onChange} label="방 종류" />;
}
