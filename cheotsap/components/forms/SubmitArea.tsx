export function SubmitArea({
  submitting,
  message,
  label,
}: {
  submitting: boolean;
  message?: string;
  label: string;
}) {
  return (
    <div>
      {message && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 p-4 text-base font-semibold text-red-700">
          {message}
        </p>
      )}
      <button
        type="submit"
        disabled={submitting}
        className="flex min-h-16 w-full items-center justify-center rounded-xl bg-accent-600 text-xl font-extrabold text-white shadow-lg shadow-accent-600/25 transition-colors hover:bg-accent-700 disabled:cursor-wait disabled:opacity-70"
      >
        {submitting ? "보내는 중…" : label}
      </button>
    </div>
  );
}

export function Done({ title, desc, onReset }: { title: string; desc: string; onReset: () => void }) {
  return (
    <div role="status" className="py-10 text-center">
      <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-navy-900 text-4xl text-white" aria-hidden="true">
        ✓
      </span>
      <h3 className="mt-6 text-2xl font-extrabold text-navy-900 md:text-3xl">{title}</h3>
      <p className="mt-3 text-lg text-muted">{desc}</p>
      <button type="button" onClick={onReset} className="mt-8 text-lg font-bold text-navy-700 underline underline-offset-4">
        다른 신청 하기
      </button>
    </div>
  );
}
