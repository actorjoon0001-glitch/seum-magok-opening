import { SectionHeading } from "@/components/ui/Section";

const PAINS = [
  "공사 중간에 추가금을 요구했어요",
  "돈 안 주면 공사를 멈추겠대요",
  "짓다 말고 연락이 끊겼어요",
  "회사가 아예 사라졌어요",
  "AS 해준다더니 오지 않아요",
  "마감을 대충 해놨어요",
  "알고 보니 소송이 수십 건이었어요",
  "계약금을 돌려주지 않아요",
];

export function Pain() {
  return (
    <section className="bg-navy-950 py-20 text-white md:py-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <SectionHeading
          light
          eyebrow="집 지어본 사람들의 이야기"
          title="이런 얘기 들어보셨죠?"
          desc="주변에서 한 번쯤은 들어본 이야기. 내 일이 되기 전에 미리 막을 장치가 필요합니다."
        />
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PAINS.map((p) => (
            <li
              key={p}
              className="flex items-start gap-3 rounded-2xl bg-navy-900 p-6 ring-1 ring-white/10"
            >
              <span aria-hidden="true" className="mt-0.5 font-serif text-4xl leading-none text-accent-400">
                &ldquo;
              </span>
              <p className="text-lg font-semibold leading-snug text-white/90">{p}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
