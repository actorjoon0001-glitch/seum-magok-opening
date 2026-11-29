interface Option<T extends string> {
  value: T;
  label: string;
  swatch?: string;
}

interface Props<T extends string> {
  options: readonly Option<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  columns?: number;
}

/** 칩 형태 단일 선택 */
export function ChipGroup<T extends string>({ options, value, onChange, label, columns }: Props<T>) {
  return (
    <div className="type-grid" role="radiogroup" aria-label={label} style={columns ? { gridTemplateColumns: `repeat(${columns}, 1fr)` } : undefined}>
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          className={`type-chip ${value === o.value ? 'active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.swatch && <span className="type-swatch" style={{ background: o.swatch }} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}
