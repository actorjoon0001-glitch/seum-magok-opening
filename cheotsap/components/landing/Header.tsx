import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
        <Link href="/" aria-label="첫삽 홈">
          <Logo />
        </Link>
        <nav className="flex items-center gap-2">
          <Link href="#how" className="hidden px-3 py-2 text-base font-semibold text-navy-800 hover:text-accent-600 md:inline">
            이용 방법
          </Link>
          <Link href="#faq" className="hidden px-3 py-2 text-base font-semibold text-navy-800 hover:text-accent-600 md:inline">
            자주 묻는 질문
          </Link>
          <Link
            href="#apply-owner"
            className="inline-flex min-h-11 items-center rounded-lg bg-accent-600 px-4 text-base font-bold text-white hover:bg-accent-700"
          >
            사전 신청
          </Link>
        </nav>
      </div>
    </header>
  );
}
