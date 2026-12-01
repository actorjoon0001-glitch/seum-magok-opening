export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 64 64" className="h-9 w-9" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill={light ? "#ffffff" : "#0f1f3d"} />
        <path d="M14 46h36" stroke="#f26b1d" strokeWidth="5" strokeLinecap="round" />
        <path d="M20 40V27l12-9 12 9v13" fill="none" stroke={light ? "#0f1f3d" : "#fff"} strokeWidth="4.5" strokeLinejoin="round" />
        <path d="M29 40v-7h6v7" fill="none" stroke={light ? "#0f1f3d" : "#fff"} strokeWidth="4" strokeLinejoin="round" />
      </svg>
      <span className={`text-2xl font-extrabold tracking-tight ${light ? "text-white" : "text-navy-900"}`}>첫삽</span>
    </span>
  );
}
