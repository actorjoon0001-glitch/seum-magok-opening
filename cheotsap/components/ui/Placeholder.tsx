/** 실제 이미지가 준비되기 전까지 쓰는 자리 표시 박스 */
export function Placeholder({
  label,
  className = "",
  dark = false,
}: {
  label: string;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={`${label} (이미지 준비 중)`}
      className={`flex items-center justify-center rounded-2xl border-2 border-dashed text-center text-base font-medium ${
        dark ? "border-white/30 bg-white/5 text-white/70" : "border-navy-100 bg-navy-50 text-navy-700/70"
      } ${className}`}
    >
      <span className="px-4">
        <svg viewBox="0 0 24 24" className="mx-auto mb-2 h-8 w-8 opacity-70" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="9" cy="10" r="2" />
          <path d="m21 16-5-5-9 9" />
        </svg>
        {label}
        <span className="mt-1 block text-sm opacity-80">이미지 자리</span>
      </span>
    </div>
  );
}
