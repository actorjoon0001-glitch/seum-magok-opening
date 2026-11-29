import { useEffect, useState } from 'react';

interface Props {
  label: string;
  value: number;
  unit?: string;
  step?: number;
  /** false 를 돌려주면 입력값을 원래대로 되돌린다 */
  onCommit: (value: number) => boolean;
}

/** 입력 중에는 자유롭게 두고, Enter·포커스 이탈 때 반영 */
export function NumberField({ label, value, unit = 'mm', step = 100, onCommit }: Props) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);

  const commit = () => {
    const n = Math.round(Number(text.replace(/,/g, '')));
    if (!Number.isFinite(n) || n === value || !onCommit(n)) setText(String(value));
  };

  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <span className="field-input">
        <input
          type="number"
          inputMode="numeric"
          step={step}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
            if (e.key === 'Escape') {
              setText(String(value));
              (e.target as HTMLInputElement).blur();
            }
          }}
        />
        <span className="field-unit">{unit}</span>
      </span>
    </label>
  );
}
