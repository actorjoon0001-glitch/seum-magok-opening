# 첫삽 — 사전 신청 랜딩페이지

소형주택(10~30평) · 모듈러주택 · 농촌체류형쉼터 건축 플랫폼 **첫삽**의 출시 전 사전 신청 페이지입니다.

- Next.js (App Router) + TypeScript + Tailwind CSS v4
- 폼 데이터 → Next.js API 라우트(`/api/leads`) → Supabase (`owner_leads`, `builder_leads`)
- 이 앱은 레포의 `cheotsap/` 폴더에 있습니다. 레포 루트의 `index.html`(개업식 초청장)과는 별개입니다.

## 폴더 구조

```
cheotsap/
├─ app/
│  ├─ layout.tsx          # SEO 메타태그, OG, 폰트
│  ├─ page.tsx            # 랜딩 (섹션 조립)
│  ├─ icon.svg            # 파비콘 (교체 가능)
│  ├─ robots.ts, sitemap.ts
│  ├─ api/leads/route.ts  # 사전 신청 저장 (서버 검증 + Supabase insert)
│  ├─ design/             # (예정) 3D 설계 — page.tsx 추가 시 /design 활성화
│  └─ bids/               # (예정) 입찰   — page.tsx 추가 시 /bids 활성화
├─ components/
│  ├─ landing/            # Hero, Pain, Solution, Steps, ForBuilders, Apply, Faq, Footer, Header
│  ├─ forms/              # 탭 폼, 건축주/시공사 폼, 입력 컴포넌트
│  └─ ui/                 # Button, Logo, Placeholder, SectionHeading
├─ lib/
│  ├─ options.ts          # 폼 선택지 (평수, 예산대 등)
│  ├─ validation.ts       # 클라이언트·서버 공통 검증
│  ├─ supabase.ts         # 서버 전용 Supabase 클라이언트
│  └─ site.ts             # 사이트명·설명·URL
├─ public/og-image.png    # OG 이미지 자리 (1200×630, 교체 필요)
├─ supabase/schema.sql    # 테이블 + RLS
└─ .env.example
```

## 1. 로컬 실행

```bash
cd cheotsap
npm install
cp .env.example .env.local   # 값 채우기 (아래 2번 참고)
npm run dev                  # http://localhost:3000
```

Supabase 값이 없어도 화면은 뜨고, 신청 제출 시에만 "저장하지 못했습니다" 오류가 납니다.

## 2. Supabase 설정

1. [supabase.com](https://supabase.com)에서 새 프로젝트를 만듭니다. Region은 `Northeast Asia (Seoul)`을 권장합니다.
2. **SQL Editor**에 `supabase/schema.sql` 내용을 붙여 넣고 **Run**을 누릅니다.
   - `owner_leads`, `builder_leads` 테이블이 생성됩니다.
   - RLS가 켜지고, `anon` 역할은 **INSERT만** 가능합니다. 조회·수정·삭제는 막혀 있습니다.
3. **Project Settings → API**에서 아래 두 값을 복사해 `.env.local`에 넣습니다.
   - `Project URL` → `SUPABASE_URL`
   - `anon public` 키 → `SUPABASE_ANON_KEY`
   - `service_role` 키는 **쓰지 않습니다.** 절대 넣지 마세요.
4. 신청 내역은 Supabase 대시보드의 **Table Editor**에서 확인합니다.

## 3. Vercel 배포 (GitHub 연결 방식)

로컬에서 `vercel` CLI로 직접 배포하지 않습니다. GitHub에 푸시하면 Vercel이 자동으로 배포합니다.

1. 변경 사항을 GitHub `main` 브랜치에 머지합니다.
2. [vercel.com](https://vercel.com) → **Add New… → Project** → 이 GitHub 레포를 **Import**합니다.
3. **Root Directory**를 `cheotsap`으로 지정합니다. ← 중요
   - Framework Preset은 `Next.js`로 자동 인식됩니다.
4. **Environment Variables**에 아래 3개를 넣습니다. (Production / Preview 모두)
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` — 예: `https://cheotsap.vercel.app` (도메인 연결 후에는 실제 도메인으로 변경)
5. **Deploy**를 누릅니다. 이후에는 `main`에 머지할 때마다 자동으로 재배포됩니다.
6. (선택) **Settings → Domains**에서 도메인을 연결하고 `NEXT_PUBLIC_SITE_URL`을 갱신한 뒤 재배포합니다.

## 출시 전 교체할 것 (TODO)

- [ ] `public/og-image.png` 실제 OG 이미지(1200×630)로 교체
- [ ] `app/icon.svg` 파비콘 최종본으로 교체 (필요 시 `app/apple-icon.png` 추가)
- [ ] 이미지 플레이스홀더(히어로, 이용 방법 4단계, 시공사 섹션)를 실제 이미지로 교체
- [ ] `components/landing/Footer.tsx` 사업자 정보 입력, 개인정보처리방침·이용약관 링크 연결
- [ ] `components/forms/fields.tsx`의 개인정보 수집·이용 안내 문구(보유 기간 등) 법률 검토

## 문구 원칙

- "100% 안전", "보장" 같은 단정 표현은 쓰지 않습니다. "위험을 줄이는 장치" 수준으로만 표현합니다.
- 특정 업체를 연상시키는 표현이나 출처 없는 통계·수치는 쓰지 않습니다.
