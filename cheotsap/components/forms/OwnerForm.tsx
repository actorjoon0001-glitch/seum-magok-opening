"use client";

import { useRef, useState } from "react";
import { BUDGET, DESIRED_SIZE, LAND_STATUS, START_TIMING } from "@/lib/options";
import { formatPhone, validateOwner } from "@/lib/validation";
import { ChoiceGroup, PrivacyConsent, SelectInput, TextInput } from "./fields";
import { Honeypot } from "./Honeypot";
import { Done, SubmitArea } from "./SubmitArea";
import { useSubmitLead } from "./useSubmitLead";

const EMPTY = {
  name: "",
  phone: "",
  land_status: "",
  land_address: "",
  desired_size: "",
  budget: "",
  start_timing: "",
  privacy_agreed: false,
  website: "",
};

export function OwnerForm() {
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
        title="사전 신청이 완료되었습니다"
        desc="첫삽이 문을 여는 대로 남겨주신 연락처로 가장 먼저 알려드릴게요. 신청해 주셔서 감사합니다."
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
        const v = validateOwner(form);
        if (!v.ok) return showErrors(v.errors, formRef.current);
        submit({ type: "owner", ...form });
      }}
    >
      <Honeypot value={form.website} onChange={(v) => set("website", v)} />
      <TextInput label="이름" name="name" required autoComplete="name" value={form.name} onChange={(v) => set("name", v)} error={errors.name} placeholder="홍길동" />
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
      <ChoiceGroup label="땅 보유 여부" name="land_status" required options={LAND_STATUS} value={form.land_status} onChange={(v) => set("land_status", v)} error={errors.land_status} />
      <TextInput
        label="땅 주소"
        name="land_address"
        hint="지번까지 몰라도 괜찮아요. 시·군·읍·면 정도만 적어 주셔도 됩니다."
        placeholder="예) 강원도 홍천군 ○○면"
        value={form.land_address}
        onChange={(v) => set("land_address", v)}
        error={errors.land_address}
      />
      <SelectInput label="희망 평수" name="desired_size" required options={DESIRED_SIZE} value={form.desired_size} onChange={(v) => set("desired_size", v)} error={errors.desired_size} />
      <SelectInput label="예산대 (토지 제외 건축비)" name="budget" required options={BUDGET} value={form.budget} onChange={(v) => set("budget", v)} error={errors.budget} />
      <SelectInput label="착공 희망 시기" name="start_timing" required options={START_TIMING} value={form.start_timing} onChange={(v) => set("start_timing", v)} error={errors.start_timing} />
      <PrivacyConsent
        items="이름, 연락처, 땅 보유 여부, 땅 주소(선택), 희망 평수, 예산대, 착공 희망 시기"
        checked={form.privacy_agreed}
        onChange={(v) => set("privacy_agreed", v)}
        error={errors.privacy_agreed}
      />
      <SubmitArea submitting={status === "submitting"} message={status === "error" ? message : ""} label="건축주 사전 신청하기" />
    </form>
  );
}
