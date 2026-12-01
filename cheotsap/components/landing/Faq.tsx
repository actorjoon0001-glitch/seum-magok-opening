import { SectionHeading } from "@/components/ui/Section";

const FAQS = [
  {
    q: "지금 신청하면 바로 이용할 수 있나요?",
    a: "첫삽은 현재 출시를 준비하고 있습니다. 사전 신청을 남겨 주시면 서비스가 열릴 때 남겨주신 연락처로 가장 먼저 안내해 드립니다.",
  },
  {
    q: "아직 땅이 없는데 신청해도 되나요?",
    a: "네, 신청하실 수 있습니다. 신청서에서 ‘알아보는 중’ 또는 ‘없음’을 선택해 주세요. 땅이 정해지면 그때 내 땅에 얹어보기를 이용하시면 됩니다.",
  },
  {
    q: "시공사는 어떤 기준으로 확인하나요?",
    a: "입점 단계에서 사업자 정보, 시공 실적, 하자보증 가능 여부를 확인합니다. 세부 기준은 서비스 출시 전에 공개할 예정입니다.",
  },
  {
    q: "첫삽을 쓰면 공사 문제가 전혀 생기지 않나요?",
    a: "그렇게 말씀드릴 수는 없습니다. 첫삽의 사양서 입찰, 공정별 분할 지급, 시공사 확인, 단계별 후기는 문제가 생길 위험을 줄이기 위한 장치입니다. 공사 계약은 건축주와 시공사가 직접 맺으며, 계약 내용은 꼼꼼히 확인하셔야 합니다.",
  },
  {
    q: "남긴 개인정보는 어디에 쓰이나요?",
    a: "출시 안내와 서비스 상담 연락에만 사용합니다. 신청서의 ‘개인정보 수집·이용 동의’에서 수집 항목과 보유 기간을 확인하실 수 있고, 언제든 삭제를 요청하실 수 있습니다.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <SectionHeading eyebrow="FAQ" title="자주 묻는 질문" />
        <div className="divide-y divide-navy-100 rounded-2xl border border-navy-100">
          {FAQS.map((f) => (
            <details key={f.q} className="group p-6 open:bg-navy-50/60">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-xl font-bold text-navy-900 [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="mr-2 text-accent-600">Q.</span>
                  {f.q}
                </span>
                <span aria-hidden="true" className="mt-1 text-2xl leading-none text-navy-600 transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-4 text-lg text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
