import { useEditor } from '../../state/editorStore';
import { ROOF_TYPES, WALL_MATERIALS } from '../../domain/catalog/exterior';
import type { RoofType, WallMaterial } from '../../domain/types';
import { ChipGroup } from '../ChipGroup';

/** 지붕 종류를 바꿀 때 기본 경사 */
const DEFAULT_PITCH: Record<RoofType, number> = { flat: 0, gable: 20, shed: 8 };

export const WALL_COLORS = ['#E8E6E1', '#FFFFFF', '#D8CFC2', '#A9A39A', '#5E6670', '#2F3A45', '#8C5A3C', '#C47A54'];
export const ROOF_COLORS = ['#3A3F45', '#1F2328', '#6B7078', '#8A4B32', '#2E4A62', '#4F5D4A'];

function Swatches({ colors, value, onChange, label }: { colors: string[]; value: string; onChange: (c: string) => void; label: string }) {
  return (
    <div className="swatches" role="radiogroup" aria-label={label}>
      {colors.map((c) => (
        <button
          key={c}
          role="radio"
          aria-checked={c.toLowerCase() === value.toLowerCase()}
          aria-label={c}
          className={`swatch ${c.toLowerCase() === value.toLowerCase() ? 'active' : ''}`}
          style={{ background: c }}
          onClick={() => onChange(c)}
        />
      ))}
      <label className="swatch custom" title="직접 선택">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label={`${label} 직접 선택`} />
        ＋
      </label>
    </div>
  );
}

export function ExteriorPanel() {
  const exterior = useEditor((s) => s.plan.exterior);
  const updateExterior = useEditor((s) => s.updateExterior);
  const updateRoof = useEditor((s) => s.updateRoof);
  return (
    <section>
      <h3 className="panel-title">외장 · 지붕</h3>
      <h4 className="panel-sub first">외장재</h4>
      <ChipGroup
        options={WALL_MATERIALS.map((m) => ({ value: m.id, label: m.label }))}
        value={exterior.wallMaterial}
        onChange={(wallMaterial: WallMaterial) => updateExterior({ wallMaterial })}
        label="외장재"
        columns={2}
      />
      <h4 className="panel-sub">외장 색</h4>
      <Swatches colors={WALL_COLORS} value={exterior.wallColor} onChange={(wallColor) => updateExterior({ wallColor })} label="외장 색" />
      <h4 className="panel-sub">지붕</h4>
      <ChipGroup
        options={ROOF_TYPES.map((r) => ({ value: r.id, label: r.label }))}
        value={exterior.roof.type}
        onChange={(type: RoofType) => updateRoof({ type, pitch: DEFAULT_PITCH[type] })}
        label="지붕 종류"
      />
      {exterior.roof.type !== 'flat' && (
        <label className="slider-field">
          <span>경사 {exterior.roof.pitch}°</span>
          <input type="range" min={5} max={40} step={1} value={exterior.roof.pitch} onChange={(e) => updateRoof({ pitch: Number(e.target.value) })} />
        </label>
      )}
      <h4 className="panel-sub">지붕 색</h4>
      <Swatches colors={ROOF_COLORS} value={exterior.roof.color} onChange={(color) => updateRoof({ color })} label="지붕 색" />
    </section>
  );
}
