"use client";

import { useState } from "react";
import type { FieldErrors } from "@/lib/validation";

type Status = "idle" | "submitting" | "done" | "error";

export function useSubmitLead() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");

  async function submit(payload: Record<string, unknown>) {
    setStatus("submitting");
    setMessage("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        if (json.errors) setErrors(json.errors);
        setMessage(json.message || "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
        setStatus("error");
        return;
      }
      setStatus("done");
    } catch {
      setMessage("인터넷 연결을 확인한 뒤 다시 시도해 주세요.");
      setStatus("error");
    }
  }

  /** 클라이언트 검증 실패 시 첫 번째 오류 위치로 스크롤 */
  function showErrors(errs: FieldErrors, formEl: HTMLFormElement | null) {
    setErrors(errs);
    setMessage("입력하지 않은 항목이 있어요. 빨간 글씨를 확인해 주세요.");
    setStatus("error");
    requestAnimationFrame(() => {
      const first = formEl?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]');
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (first instanceof HTMLInputElement || first instanceof HTMLSelectElement) first.focus({ preventScroll: true });
    });
  }

  function clearError(key: string) {
    if (!errors[key]) return;
    setErrors((e) => {
      const next = { ...e };
      delete next[key];
      return next;
    });
  }

  function reset() {
    setStatus("idle");
    setErrors({});
    setMessage("");
  }

  return { status, errors, message, submit, showErrors, clearError, reset };
}
