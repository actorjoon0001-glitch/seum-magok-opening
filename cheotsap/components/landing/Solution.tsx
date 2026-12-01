import { SectionHeading } from "@/components/ui/Section";

const ITEMS = [
  {
    title: "사양서 확정 후 입찰",
    result: "추가금 사유를 제한해요",
    desc: "자재·평면·마감 사양을 먼저 확정하고 그 사양서로 입찰을 받습니다. 계약 범위가 분명해져 공사 중 추가금이 생길 여지를 줄입니다.",
    icon: "doc",
  },
  {
    title: "공정별 분할 지급",
    result: "공사가 끝난 만큼만 지급해요",
    desc: "기초, 골조, 마감처럼 공정 단위로 나눠 지급합니다. 진행된 만큼만 대금이 나가도록 해 한 번에 큰돈이 묶이는 위험을 줄입니다.",
    icon: "step",
  },
  {
    title: "시공사 검증",
    result: "사업자·시공 실적·하자보증을 확인해요",
    desc: "입점 단계에서 사업자 정보, 시공 실적, 하자보증 가능 여부를 확인한 시공사만 입찰에 참여할 수 있습니다.",
    icon: "check",
  },
  {
    title: "단계별 실제 후기",
    result: "계약한 건축주만 작성해요",
    desc: "실제로 계약한 건축주만 공정 단계마다 후기를 남길 수 있습니다. 완공 후 한 줄 평이 아니라 과정 전체를 볼 수 있어요.",
    icon: "review",
  },
] as const;

function Icon({ name }: { name: (typeof ITEMS)[number]["icon"] }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true" {...common}>
      {name === "doc" && (
        <>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5M9 13h6M9 17h4" />
        </>
      )}
      {name === "step" && <path d="M4 20h4v-5h4v-5h4V5h4" />}
      {name === "check" && (
        <>
          <path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z" />
          <path d="m9 12 2 2 4-4" />
        </>
      )}
      {name === "review" && (
        <>
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
          <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" />
        </>
      )}
    </svg>
  );
}

export function Solution() {
  return (
    <section className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <SectionHeading
          eyebrow="위험을 줄이는 4가지 장치"
          title="첫삽은 이렇게 다릅니다"
          desc="문제를 완전히 없앨 수는 없지만, 문제가 생길 틈은 줄일 수 있습니다."
        />
        <div className="grid gap-5 md:grid-cols-2">
          {ITEMS.map((it, i) => (
            <article key={it.title} className="rounded-2xl border border-navy-100 bg-navy-50/60 p-7 md:p-8">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-white">
                  <Icon name={it.icon} />
                </span>
                <div>
                  <p className="text-base font-bold text-accent-600">0{i + 1}</p>
                  <h3 className="text-2xl font-extrabold text-navy-900">{it.title}</h3>
                </div>
              </div>
              <p className="mt-5 flex items-center gap-2 text-lg font-bold text-navy-800">
                <span aria-hidden="true" className="text-accent-600">→</span>
                {it.result}
              </p>
              <p className="mt-2 text-lg text-muted">{it.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
