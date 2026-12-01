import Link from "next/link";

type Variant = "primary" | "secondary" | "ghostLight";

const styles: Record<Variant, string> = {
  primary: "bg-accent-600 text-white hover:bg-accent-700 shadow-lg shadow-accent-600/25",
  secondary: "bg-white text-navy-900 ring-2 ring-navy-900 hover:bg-navy-50",
  ghostLight: "bg-white/10 text-white ring-2 ring-white/70 hover:bg-white/20",
};

export function ButtonLink({
  href,
  variant = "primary",
  className = "",
  children,
}: {
  href: string;
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-14 items-center justify-center rounded-xl px-7 text-lg font-bold transition-colors ${styles[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
