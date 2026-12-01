"use client";

import { useEffect, useState } from "react";
import { BuilderForm } from "./BuilderForm";
import { OwnerForm } from "./OwnerForm";

type Tab = "owner" | "builder";

const TABS: { key: Tab; label: string; anchor: string }[] = [
  { key: "owner", label: "건축주", anchor: "apply-owner" },
  { key: "builder", label: "시공사", anchor: "apply-builder" },
];

export function LeadForms() {
  const [tab, setTab] = useState<Tab>("owner");

  // #apply-owner / #apply-builder 로 들어오거나 해당 링크를 누르면 탭을 바꿉니다.
  // (Next.js Link 는 hashchange 이벤트를 내지 않으므로 클릭도 직접 감지)
  useEffect(() => {
    const fromHash = (h: string) => {
      if (h.endsWith("#apply-builder")) setTab("builder");
      else if (h.endsWith("#apply-owner")) setTab("owner");
    };
    fromHash(window.location.hash);
    const onHash = () => fromHash(window.location.hash);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[href*='#apply-']");
      if (a) fromHash(a.getAttribute("href") || "");
    };
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div className="rounded-3xl bg-white p-5 shadow-xl ring-1 ring-navy-100 sm:p-8 md:p-10">
      <div role="tablist" aria-label="신청 유형" className="mb-8 grid grid-cols-2 gap-2 rounded-2xl bg-navy-50 p-1.5">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            id={`tab-${t.key}`}
            aria-selected={tab === t.key}
            aria-controls={`panel-${t.key}`}
            type="button"
            onClick={() => {
              setTab(t.key);
              history.replaceState(null, "", `#${t.anchor}`);
            }}
            className={`min-h-14 rounded-xl text-lg font-extrabold transition-colors ${
              tab === t.key ? "bg-navy-900 text-white shadow" : "text-navy-700 hover:bg-white"
            }`}
          >
            {t.label} 사전 신청
          </button>
        ))}
      </div>

      {/* 두 폼을 모두 마운트해 두고 숨겨서, 탭을 바꿔도 입력값이 유지되게 합니다. */}
      <div role="tabpanel" id="panel-owner" aria-labelledby="tab-owner" hidden={tab !== "owner"}>
        <OwnerForm />
      </div>
      <div role="tabpanel" id="panel-builder" aria-labelledby="tab-builder" hidden={tab !== "builder"}>
        <BuilderForm />
      </div>
    </div>
  );
}
