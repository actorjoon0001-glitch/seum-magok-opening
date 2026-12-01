import { ButtonLink } from "@/components/ui/Button";
import { Placeholder } from "@/components/ui/Placeholder";

const POINTS = [
  { title: "영업비 부담 없이", desc: "광고·영업에 쓰던 시간과 비용 대신, 입찰 요청이 들어오는 구조입니다." },
  { title: "땅과 예산이 확인된 고객", desc: "땅 보유 여부와 예산대를 먼저 확인한 건축주의 요청만 받습니다." },
  { title: "사양서가 확정된 요청", desc: "범위가 정해진 사양서로 견적을 내므로 재견적과 분쟁 여지가 줄어듭니다." },
  { title: "쌓이는 평판", desc: "계약한 건축주의 단계별 후기가 다음 입찰에서 업체의 이력이 됩니다." },
];

export function ForBuilders() {
  return (
    <section className="bg-navy-900 py-20 text-white md:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 md:grid-cols-2 md:px-6">
        <div>
          <p className="mb-3 text-base font-bold text-accent-400">시공사 대표님께</p>
          <h2 className="text-3xl font-extrabold leading-snug md:text-4xl">
            영업비 없이,
            <br />
            땅과 예산이 확인된 고객만
          </h2>
          <ul className="mt-8 space-y-5">
            {POINTS.map((p) => (
              <li key={p.title} className="flex gap-4">
                <span aria-hidden="true" className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-500 text-base font-bold text-white">
                  ✓
                </span>
                <div>
                  <p className="text-xl font-bold">{p.title}</p>
                  <p className="mt-1 text-lg text-white/75">{p.desc}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-base text-white/60">
            입점 시 사업자 정보, 시공 실적, 하자보증 가능 여부 확인 절차가 있습니다.
          </p>
          <ButtonLink href="#apply-builder" className="mt-6 w-full sm:w-auto">
            시공사 입점 신청
          </ButtonLink>
        </div>
        <Placeholder dark label="시공사 입찰 화면 미리보기" className="aspect-[4/3] w-full" />
      </div>
    </section>
  );
}
