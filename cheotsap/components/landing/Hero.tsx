import { ButtonLink } from "@/components/ui/Button";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy-900 text-white">
      {/* 은은한 대지 등고선 패턴 (독자 디자인) */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden="true">
        <defs>
          <pattern id="contour" width="160" height="160" patternUnits="userSpaceOnUse">
            <path d="M0 120 Q40 90 80 110 T160 100" fill="none" stroke="#fff" strokeWidth="1.5" />
            <path d="M0 140 Q50 115 90 132 T160 124" fill="none" stroke="#fff" strokeWidth="1.5" />
            <path d="M0 60 Q40 40 80 55 T160 45" fill="none" stroke="#fff" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#contour)" />
      </svg>

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:px-6 md:py-24">
        <div>
          <p className="mb-5 inline-block rounded-full bg-accent-500/15 px-4 py-1.5 text-base font-bold text-accent-300 ring-1 ring-accent-400/40">
            10~30평 소형주택 · 모듈러주택 · 농촌체류형쉼터
          </p>
          <h1 className="text-4xl font-extrabold leading-tight md:text-6xl">
            집 짓다
            <br />
            <span className="text-accent-400">10년</span> 늙지 마세요
          </h1>
          <p className="mt-6 text-xl font-semibold text-white md:text-2xl">첫 삽 뜨기 전에, 첫삽.</p>
          <p className="mt-3 text-lg text-white/80 md:text-xl">
            내 땅에 직접 지어보고,
            <br className="sm:hidden" /> 검증된 시공사에게만 견적 받으세요.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="#apply-owner" variant="primary">
              건축주 사전 신청
            </ButtonLink>
            <ButtonLink href="#apply-builder" variant="ghostLight">
              시공사 입점 신청
            </ButtonLink>
          </div>
          <p className="mt-4 text-base text-white/60">지금은 출시 전입니다. 신청해 주시면 오픈 소식을 가장 먼저 알려드려요.</p>
        </div>

        <HeroVisual />
      </div>
    </section>
  );
}

/** 3D 미리보기 이미지가 준비되기 전 쓰는 일러스트형 플레이스홀더 */
function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md md:max-w-none">
      <div className="rounded-3xl bg-white/5 p-4 ring-1 ring-white/15">
        <svg viewBox="0 0 400 300" className="w-full" role="img" aria-label="내 땅 위에 3D로 얹어본 소형주택 예시 (이미지 자리)">
          {/* 대지 */}
          <polygon points="40,210 200,140 360,210 200,280" fill="#1f3a6b" stroke="#2c4c86" strokeWidth="2" />
          <polygon points="40,210 200,140 360,210 200,280" fill="none" stroke="#fb923c" strokeWidth="2" strokeDasharray="6 6" />
          {/* 집 */}
          <polygon points="140,200 200,174 260,200 200,226" fill="#dde5f2" />
          <polygon points="140,200 200,226 200,176 140,150" fill="#f1f4fa" />
          <polygon points="260,200 200,226 200,176 260,150" fill="#b9c7e0" />
          <polygon points="140,150 200,110 200,176" fill="#f26b1d" />
          <polygon points="260,150 200,110 200,176" fill="#c94a0b" />
          <polygon points="162,184 175,190 175,215 162,209" fill="#1f3a6b" />
          <polygon points="218,186 240,176 240,190 218,200" fill="#1f3a6b" opacity="0.7" />
          {/* 나무 */}
          <circle cx="95" cy="200" r="14" fill="#3d7a5a" />
          <circle cx="310" cy="205" r="11" fill="#3d7a5a" />
        </svg>
        <div className="mt-2 flex items-center justify-between px-1 text-sm text-white/60">
          <span>내 땅 위 3D 미리보기</span>
          <span>이미지 자리</span>
        </div>
      </div>
    </div>
  );
}
