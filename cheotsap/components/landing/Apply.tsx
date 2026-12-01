import { LeadForms } from "@/components/forms/LeadForms";
import { SectionHeading } from "@/components/ui/Section";

export function Apply() {
  return (
    <section id="apply" className="relative bg-navy-50 py-20 md:py-28">
      {/* 히어로·헤더 버튼이 가리키는 앵커 */}
      <span id="apply-owner" className="absolute -top-16" aria-hidden="true" />
      <span id="apply-builder" className="absolute -top-16" aria-hidden="true" />
      <div className="mx-auto max-w-2xl px-4 md:px-6">
        <SectionHeading
          eyebrow="사전 신청"
          title="출시 소식, 가장 먼저 받아보세요"
          desc="1분이면 충분합니다. 신청 내용은 출시 안내와 상담 연락에만 사용합니다."
        />
        <LeadForms />
      </div>
    </section>
  );
}
