import {
  ANNUAL_PROJECTS,
  BUDGET,
  BUILD_METHOD,
  DESIRED_SIZE,
  LAND_STATUS,
  REGIONS,
  START_TIMING,
} from "./options";

// 클라이언트와 서버(API 라우트)가 같은 규칙을 씁니다.

export type OwnerLead = {
  name: string;
  phone: string;
  land_status: string;
  land_address: string | null;
  desired_size: string;
  budget: string;
  start_timing: string;
  privacy_agreed: boolean;
};

export type BuilderLead = {
  company_name: string;
  manager_name: string;
  phone: string;
  business_number: string;
  main_method: string;
  main_method_etc: string | null;
  service_regions: string[];
  annual_projects: string;
  privacy_agreed: boolean;
};

export type FieldErrors = Record<string, string>;

const MOBILE_RE = /^01[0-9]-?\d{3,4}-?\d{4}$/;
const PHONE_RE = /^0\d{1,2}-?\d{3,4}-?\d{4}$/; // 시공사는 일반전화도 허용
const BIZ_RE = /^\d{3}-?\d{2}-?\d{5}$/;

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const oneOf = (v: string, list: readonly string[]) => list.includes(v);

export function formatPhone(raw: string) {
  const d = raw.replace(/\D/g, "").slice(0, 11);
  if (d.startsWith("02")) {
    if (d.length <= 2) return d;
    if (d.length <= 5) return `${d.slice(0, 2)}-${d.slice(2)}`;
    if (d.length <= 9) return `${d.slice(0, 2)}-${d.slice(2, 5)}-${d.slice(5)}`;
    return `${d.slice(0, 2)}-${d.slice(2, 6)}-${d.slice(6, 10)}`;
  }
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}-${d.slice(3)}`;
  if (d.length <= 10) return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
}

export function formatBizNumber(raw: string) {
  const d = raw.replace(/\D/g, "").slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 5) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5)}`;
}

export function validateOwner(input: Record<string, unknown>) {
  const errors: FieldErrors = {};
  const data: OwnerLead = {
    name: str(input.name),
    phone: str(input.phone),
    land_status: str(input.land_status),
    land_address: str(input.land_address) || null,
    desired_size: str(input.desired_size),
    budget: str(input.budget),
    start_timing: str(input.start_timing),
    privacy_agreed: input.privacy_agreed === true,
  };

  if (!data.name) errors.name = "이름을 입력해 주세요.";
  else if (data.name.length > 50) errors.name = "50자 이내로 입력해 주세요.";
  if (!MOBILE_RE.test(data.phone)) errors.phone = "휴대폰 번호를 정확히 입력해 주세요. (예: 010-1234-5678)";
  if (!oneOf(data.land_status, LAND_STATUS)) errors.land_status = "땅 보유 여부를 선택해 주세요.";
  if (data.land_address && data.land_address.length > 200) errors.land_address = "200자 이내로 입력해 주세요.";
  if (!oneOf(data.desired_size, DESIRED_SIZE)) errors.desired_size = "희망 평수를 선택해 주세요.";
  if (!oneOf(data.budget, BUDGET)) errors.budget = "예산대를 선택해 주세요.";
  if (!oneOf(data.start_timing, START_TIMING)) errors.start_timing = "착공 희망 시기를 선택해 주세요.";
  if (!data.privacy_agreed) errors.privacy_agreed = "개인정보 수집·이용에 동의해 주세요.";

  return { data, errors, ok: Object.keys(errors).length === 0 };
}

export function validateBuilder(input: Record<string, unknown>) {
  const errors: FieldErrors = {};
  const regions = Array.isArray(input.service_regions)
    ? Array.from(new Set(input.service_regions.map(str).filter((r) => oneOf(r, REGIONS))))
    : [];
  const data: BuilderLead = {
    company_name: str(input.company_name),
    manager_name: str(input.manager_name),
    phone: str(input.phone),
    business_number: str(input.business_number),
    main_method: str(input.main_method),
    main_method_etc: str(input.main_method_etc) || null,
    service_regions: regions,
    annual_projects: str(input.annual_projects),
    privacy_agreed: input.privacy_agreed === true,
  };

  if (!data.company_name) errors.company_name = "업체명을 입력해 주세요.";
  else if (data.company_name.length > 100) errors.company_name = "100자 이내로 입력해 주세요.";
  if (!data.manager_name) errors.manager_name = "담당자 이름을 입력해 주세요.";
  else if (data.manager_name.length > 50) errors.manager_name = "50자 이내로 입력해 주세요.";
  if (!PHONE_RE.test(data.phone)) errors.phone = "연락처를 정확히 입력해 주세요.";
  if (!BIZ_RE.test(data.business_number)) errors.business_number = "사업자등록번호 10자리를 입력해 주세요. (예: 123-45-67890)";
  if (!oneOf(data.main_method, BUILD_METHOD)) errors.main_method = "주력 공법을 선택해 주세요.";
  if (data.main_method !== "기타") data.main_method_etc = null;
  else if (!data.main_method_etc) errors.main_method_etc = "어떤 공법인지 적어 주세요.";
  else if (data.main_method_etc.length > 100) errors.main_method_etc = "100자 이내로 입력해 주세요.";
  if (data.service_regions.length === 0) errors.service_regions = "시공 가능 지역을 하나 이상 선택해 주세요.";
  if (!oneOf(data.annual_projects, ANNUAL_PROJECTS)) errors.annual_projects = "연간 시공 실적을 선택해 주세요.";
  if (!data.privacy_agreed) errors.privacy_agreed = "개인정보 수집·이용에 동의해 주세요.";

  return { data, errors, ok: Object.keys(errors).length === 0 };
}
