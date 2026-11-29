-- 하우스플랜 Supabase 스키마
-- Supabase 대시보드 → SQL Editor 에 붙여 넣고 실행

create extension if not exists pgcrypto;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  customer_name text not null default '',
  memo text not null default '',
  template_id text,
  plan jsonb not null,
  share_token uuid unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_owner_updated on public.projects (owner_id, updated_at desc);

-- updated_at 자동 갱신
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

-- 본인 프로젝트만 읽기·쓰기
alter table public.projects enable row level security;

drop policy if exists "own projects select" on public.projects;
create policy "own projects select" on public.projects for select using (auth.uid() = owner_id);
drop policy if exists "own projects insert" on public.projects;
create policy "own projects insert" on public.projects for insert with check (auth.uid() = owner_id);
drop policy if exists "own projects update" on public.projects;
create policy "own projects update" on public.projects for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "own projects delete" on public.projects;
create policy "own projects delete" on public.projects for delete using (auth.uid() = owner_id);

-- 공유 링크 보기: 토큰을 아는 사람은 이름·도면만 읽을 수 있음 (고객명·메모 제외)
create or replace function public.get_shared_project(token uuid)
returns table (name text, plan jsonb, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select p.name, p.plan, p.updated_at from public.projects p where p.share_token = token;
$$;

revoke all on function public.get_shared_project(uuid) from public;
grant execute on function public.get_shared_project(uuid) to anon, authenticated;
