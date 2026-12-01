import { Logo } from "@/components/ui/Logo";

// TODO: 사업자 정보가 확정되면 아래 값을 채우세요.
const BIZ = [
  ["상호", "(준비 중)"],
  ["대표자", "(준비 중)"],
  ["사업자등록번호", "000-00-00000"],
  ["통신판매업 신고번호", "(준비 중)"],
  ["주소", "(준비 중)"],
  ["고객문의", "(이메일 준비 중)"],
];

export function Footer() {
  return (
    <footer className="bg-navy-950 py-12 text-white/70">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <Logo light />
        <p className="mt-3 text-base">첫 삽 뜨기 전에, 첫삽.</p>
        <dl className="mt-8 grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
          {BIZ.map(([k, v]) => (
            <div key={k} className="flex gap-2">
              <dt className="shrink-0 text-white/50">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {/* TODO: 약관·개인정보처리방침 페이지 연결 */}
          <a href="#" className="font-bold text-white hover:underline">개인정보처리방침</a>
          <a href="#" className="hover:underline">이용약관</a>
        </div>
        <p className="mt-6 text-sm text-white/40">© {new Date().getFullYear()} 첫삽. All rights reserved.</p>
      </div>
    </footer>
  );
}
