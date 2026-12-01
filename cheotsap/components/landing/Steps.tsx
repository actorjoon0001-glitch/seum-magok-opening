import { SectionHeading } from "@/components/ui/Section";
import { Placeholder } from "@/components/ui/Placeholder";

const STEPS = [
  { title: "3D로 설계", desc: "평면과 외관을 골라 원하는 집을 3D로 직접 만들어 봅니다." },
  { title: "내 땅에 얹어보기", desc: "내 땅의 지번을 입력하고, 설계한 집을 그 위에 올려 배치를 확인합니다." },
  { title: "시공사 입찰 받기", desc: "확정한 사양서로 검증 절차를 거친 시공사들의 견적을 받습니다." },
  { title: "비교하고 계약", desc: "견적, 시공 실적, 단계별 후기를 나란히 보고 직접 고릅니다." },
];

export function Steps() {
  return (
    <section id="how" className="bg-navy-50 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <SectionHeading eyebrow="이용 방법" title="4단계면 견적까지" desc="출시되면 아래 순서로 이용하실 수 있어요." />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy-100">
              <Placeholder label={`${s.title} 화면`} className="aspect-[4/3]" />
              <p className="mt-5 text-base font-bold text-accent-600">STEP {i + 1}</p>
              <h3 className="mt-1 text-2xl font-extrabold text-navy-900">{s.title}</h3>
              <p className="mt-2 text-lg text-muted">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
