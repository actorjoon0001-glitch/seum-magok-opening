"use client";

import { useId } from "react";

const inputCls =
  "block w-full min-h-14 rounded-xl border-2 border-navy-100 bg-white px-4 text-lg text-ink placeholder:text-navy-700/40 focus:border-navy-600 focus:outline-none aria-[invalid=true]:border-red-600";

export function Field({
  label,
  required,
  hint,
  error,
  children,
  id,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-lg font-bold text-navy-900">
        {label}
        {required ? <span className="ml-1 text-accent-600">*</span> : <span className="ml-2 text-base font-medium text-muted">(선택)</span>}
      </label>
      {hint && <p className="-mt-1 mb-2 text-base text-muted">{hint}</p>}
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-base font-semibold text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextInput({
  label,
  name,
  value,
  onChange,
  error,
  required,
  hint,
  ...rest
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  required?: boolean;
  hint?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "name">) {
  const id = useId();
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint}>
      <input
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        aria-required={required}
        className={inputCls}
        {...rest}
      />
    </Field>
  );
}

export function SelectInput({
  label,
  name,
  value,
  onChange,
  options,
  error,
  required,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  error?: string;
  required?: boolean;
}) {
  const id = useId();
  return (
    <Field id={id} label={label} required={required} error={error}>
      <select
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        aria-required={required}
        className={`${inputCls} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%231f3a6b%22 stroke-width=%222.5%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:1.4rem] bg-[right_1rem_center] bg-no-repeat pr-12`}
      >
        <option value="">선택해 주세요</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** 큰 버튼형 라디오 (터치하기 쉽게) */
export function ChoiceGroup({
  label,
  name,
  value,
  onChange,
  options,
  error,
  required,
  columns = 3,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  error?: string;
  required?: boolean;
  columns?: 2 | 3 | 4;
}) {
  const id = useId();
  const cols = { 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-2 sm:grid-cols-4" }[columns];
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-2 block text-lg font-bold text-navy-900">
        {label}
        {required && <span className="ml-1 text-accent-600">*</span>}
      </legend>
      <div className={`grid gap-2 ${cols}`}>
        {options.map((o) => (
          <label
            key={o}
            className="flex min-h-14 cursor-pointer items-center justify-center rounded-xl border-2 border-navy-100 bg-white px-2 text-center text-lg font-semibold text-navy-800 has-[:checked]:border-navy-900 has-[:checked]:bg-navy-900 has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent-500"
          >
            <input
              type="radio"
              name={name}
              value={o}
              checked={value === o}
              onChange={() => onChange(o)}
              className="sr-only"
            />
            {o}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-base font-semibold text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function MultiChoice({
  label,
  values,
  onChange,
  options,
  error,
  required,
  hint,
}: {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
  options: readonly string[];
  error?: string;
  required?: boolean;
  hint?: string;
}) {
  const id = useId();
  const toggle = (o: string) => onChange(values.includes(o) ? values.filter((v) => v !== o) : [...values, o]);
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-2 block text-lg font-bold text-navy-900">
        {label}
        {required && <span className="ml-1 text-accent-600">*</span>}
      </legend>
      {hint && <p className="-mt-1 mb-2 text-base text-muted">{hint}</p>}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {options.map((o) => (
          <label
            key={o}
            className="flex min-h-12 cursor-pointer items-center justify-center rounded-lg border-2 border-navy-100 bg-white text-lg font-semibold text-navy-800 has-[:checked]:border-navy-900 has-[:checked]:bg-navy-900 has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent-500"
          >
            <input type="checkbox" checked={values.includes(o)} onChange={() => toggle(o)} className="sr-only" />
            {o}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-base font-semibold text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function PrivacyConsent({
  checked,
  onChange,
  error,
  items,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  error?: string;
  items: string;
}) {
  const id = useId();
  return (
    <div className="rounded-xl bg-navy-50 p-5">
      <details className="mb-4 text-base text-muted">
        <summary className="cursor-pointer font-semibold text-navy-800">개인정보 수집·이용 안내 보기</summary>
        {/* TODO: 법률 검토 후 최종 문구 확정 */}
        <dl className="mt-3 space-y-2">
          <div>
            <dt className="font-bold text-navy-900">수집 항목</dt>
            <dd>{items}</dd>
          </div>
          <div>
            <dt className="font-bold text-navy-900">이용 목적</dt>
            <dd>서비스 출시 안내 및 사전 신청 관련 상담 연락</dd>
          </div>
          <div>
            <dt className="font-bold text-navy-900">보유 기간</dt>
            <dd>수집일로부터 1년 또는 동의 철회 시까지 (철회 요청 시 지체 없이 파기)</dd>
          </div>
          <div>
            <dd>동의를 거부하실 수 있으며, 이 경우 사전 신청이 제한됩니다.</dd>
          </div>
        </dl>
      </details>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-1 h-7 w-7 shrink-0 accent-accent-600"
        />
        <span className="text-lg font-bold text-navy-900">
          개인정보 수집·이용에 동의합니다 <span className="text-accent-600">(필수)</span>
        </span>
      </label>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-base font-semibold text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
