"use client";

import { useRef, useState } from "react";
import { ANNUAL_PROJECTS, BUILD_METHOD, REGIONS } from "@/lib/options";
import { formatBizNumber, formatPhone, validateBuilder } from "@/lib/validation";
import { ChoiceGroup, MultiChoice, PrivacyConsent, SelectInput, TextInput } from "./fields";
import { Honeypot } from "./Honeypot";
import { Done, SubmitArea } from "./SubmitArea";
import { useSubmitLead } from "./useSubmitLead";

const EMPTY = {
  company_name: "",
  manager_name: "",
  phone: "",
  business_number: "",
  main_method: "",
  main_method_etc: "",
  service_regions: [] as string[],
  annual_projects: "",
  privacy_agreed: false,
  website: "",
};

export function BuilderForm() {
  const [form, setForm] = useState(EMPTY);
  const formRef = useRef<HTMLFormElement>(null);
  const { status, errors, message, submit, showErrors, clearError, reset } = useSubmitLead();

  const set = <K extends keyof typeof EMPTY>(k: K, v: (typeof EMPTY)[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    clearError(k);
  };

  if (status === "done") {
    return (
      <Done
        title="입점 신청이 접수되었습니다"
        desc="담당자가 확인 후 남겨주신 연락처로 입점 절차를 안내해 드리겠습니다. 감사합니다."
        onReset={() => {
          setForm(EMPTY);
          reset();
        }}
      />
    );
  }

  return (
    <form
      ref={formRef}
      noValidate
      className="relative space-y-7"
      onSubmit={(e) => {
        e.preventDefault();
        const v = validateBuilder(form);
        if (!v.ok) return showErrors(v.errors, formRef.current);
        submit({ type: "builder", ...form });
      }}
    >
      <Honeypot value={form.website} onChange={(v) => set("website", v)} />
      <TextInput label="업체명" name="company_name" required autoComplete="organization" value={form.company_name} onChange={(v) => set("company_name", v)} error={errors.company_name} />
      <TextInput label="담당자" name="manager_name" required autoComplete="name" value={form.manager_name} onChange={(v) => set("manager_name", v)} error={errors.manager_name} />
      <TextInput
        label="연락처"
        name="phone"
        required
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        placeholder="010-1234-5678"
        value={form.phone}
        onChange={(v) => set("phone", formatPhone(v))}
        error={errors.phone}
      />
      <TextInput
        label="사업자등록번호"
        name="business_number"
        required
        inputMode="numeric"
        placeholder="123-45-67890"
        value={form.business_number}
        onChange={(v) => set("business_number", formatBizNumber(v))}
        error={errors.business_number}
      />
      <ChoiceGroup label="주력 공법" name="main_method" required columns={4} options={BUILD_METHOD} value={form.main_method} onChange={(v) => set("main_method", v)} error={errors.main_method} />
      {form.main_method === "기타" && (
        <TextInput label="기타 공법" name="main_method_etc" required placeholder="예) 철근콘크리트, 스틸하우스" value={form.main_method_etc} onChange={(v) => set("main_method_etc", v)} error={errors.main_method_etc} />
      )}
      <MultiChoice
        label="시공 가능 지역"
        required
        hint="여러 곳을 고를 수 있어요."
        options={REGIONS}
        values={form.service_regions}
        onChange={(v) => set("service_regions", v)}
        error={errors.service_regions}
      />
      <SelectInput label="연간 시공 실적" name="annual_projects" required options={ANNUAL_PROJECTS} value={form.annual_projects} onChange={(v) => set("annual_projects", v)} error={errors.annual_projects} />
      <PrivacyConsent
        items="업체명, 담당자 이름, 연락처, 사업자등록번호, 주력 공법, 시공 가능 지역, 연간 시공 실적"
        checked={form.privacy_agreed}
        onChange={(v) => set("privacy_agreed", v)}
        error={errors.privacy_agreed}
      />
      <SubmitArea submitting={status === "submitting"} message={status === "error" ? message : ""} label="시공사 입점 신청하기" />
    </form>
  );
}
