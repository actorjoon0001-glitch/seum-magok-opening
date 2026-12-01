// 폼 선택지. DB 체크 제약(supabase/schema.sql)과 값이 맞아야 하는 항목은 주석으로 표시.

export const LAND_STATUS = ["있음", "알아보는 중", "없음"] as const; // DB check

export const DESIRED_SIZE = [
  "10평 미만",
  "10~15평",
  "16~20평",
  "21~25평",
  "26~30평",
  "30평 초과",
  "아직 모르겠어요",
] as const;

export const BUDGET = [
  "5천만 원 미만",
  "5천만 ~ 1억 원",
  "1억 ~ 1억 5천만 원",
  "1억 5천만 ~ 2억 원",
  "2억 원 이상",
  "아직 모르겠어요",
] as const;

export const START_TIMING = [
  "3개월 이내",
  "6개월 이내",
  "1년 이내",
  "1년 이후",
  "아직 정하지 않았어요",
] as const;

export const BUILD_METHOD = ["경량철골", "목조", "모듈러", "기타"] as const; // DB check

export const REGIONS = [
  "서울", "경기", "인천", "강원", "충북", "충남", "대전", "세종", "전북",
  "전남", "광주", "경북", "경남", "대구", "울산", "부산", "제주",
] as const;

export const ANNUAL_PROJECTS = [
  "5건 미만",
  "5~9건",
  "10~19건",
  "20건 이상",
] as const;
