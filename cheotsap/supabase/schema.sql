-- 첫삽 사전 신청 테이블
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행하세요. 여러 번 실행해도 안전합니다.

create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────
-- 1) 건축주 사전 신청
-- ─────────────────────────────────────────────
create table if not exists public.owner_leads (
  id              uuid primary key default gen_random_uuid(),
  name            text not null check (char_length(name) between 1 and 50),
  phone           text not null check (phone ~ '^01[0-9]-?[0-9]{3,4}-?[0-9]{4}$'),
  land_status     text not null check (land_status in ('있음', '알아보는 중', '없음')),
  land_address    text check (land_address is null or char_length(land_address) <= 200),
  desired_size    text not null check (char_length(desired_size) <= 50),
  budget          text not null check (char_length(budget) <= 50),
  start_timing    text not null check (char_length(start_timing) <= 50),
  privacy_agreed  boolean not null check (privacy_agreed = true),
  created_at      timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- 2) 시공사 입점 신청
-- ─────────────────────────────────────────────
create table if not exists public.builder_leads (
  id                uuid primary key default gen_random_uuid(),
  company_name      text not null check (char_length(company_name) between 1 and 100),
  manager_name      text not null check (char_length(manager_name) between 1 and 50),
  phone             text not null check (char_length(phone) between 9 and 20),
  business_number   text not null check (business_number ~ '^[0-9]{3}-?[0-9]{2}-?[0-9]{5}$'),
  main_method       text not null check (main_method in ('경량철골', '목조', '모듈러', '기타')),
  main_method_etc   text check (main_method_etc is null or char_length(main_method_etc) <= 100),
  service_regions   text[] not null check (cardinality(service_regions) between 1 and 17),
  annual_projects   text not null check (char_length(annual_projects) <= 50),
  privacy_agreed    boolean not null check (privacy_agreed = true),
  created_at        timestamptz not null default now()
);

create index if not exists owner_leads_created_at_idx   on public.owner_leads (created_at desc);
create index if not exists builder_leads_created_at_idx on public.builder_leads (created_at desc);

-- ─────────────────────────────────────────────
-- 3) RLS: anon 은 INSERT 만 가능 (조회·수정·삭제 불가)
--    데이터 확인은 Supabase 대시보드(Table Editor)에서 합니다.
-- ─────────────────────────────────────────────
alter table public.owner_leads   enable row level security;
alter table public.builder_leads enable row level security;

-- 혹시 열려 있던 권한 정리
revoke all on public.owner_leads   from anon, authenticated;
revoke all on public.builder_leads from anon, authenticated;
grant insert on public.owner_leads   to anon;
grant insert on public.builder_leads to anon;

drop policy if exists "anon can insert owner_leads" on public.owner_leads;
create policy "anon can insert owner_leads"
  on public.owner_leads
  for insert
  to anon
  with check (privacy_agreed = true);

drop policy if exists "anon can insert builder_leads" on public.builder_leads;
create policy "anon can insert builder_leads"
  on public.builder_leads
  for insert
  to anon
  with check (privacy_agreed = true);
