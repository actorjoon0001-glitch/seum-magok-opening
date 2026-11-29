# 하우스플랜 — 3D 주택 설계 상담 웹앱

영업 상담용 2D 평면 편집 + 3D 보기 웹앱. (임시 브랜드명, `src/app/brand.ts`·`theme.css`에서 변경)

## 실행
```bash
cd app
npm install
npm run dev      # 개발 서버
npm test         # 핵심 로직 테스트 (Vitest)
npm run build    # 타입 검사 + 배포 빌드 (dist/)
```

## 구조
| 폴더 | 역할 |
|---|---|
| `src/domain` | 순수 로직(타입·기하·면적·카탈로그). UI/three.js 의존 없음, 테스트 대상 |
| `src/state` | Zustand 스토어 |
| `src/editor2d` | SVG 평면 편집기 (뷰포트·도구·치수선) |
| `src/viewer3d` | three.js 3D 보기 |
| `src/templates` | 기본 평면 |
| `src/data` | 저장소(로컬 / Supabase), 로그인, 공유 링크 |
| `supabase/schema.sql` | Supabase 테이블·권한(RLS)·공유 함수 |
| `src/ui` | 화면 레이아웃·패널 |
| `docs/screens` | 단계별 화면 캡처 |

## 규칙
- 길이 단위는 모두 mm. 방 사각형은 **벽 중심선** 기준, 면적도 벽 중심선 기준.
- 벽은 저장하지 않고 방에서 계산(파생 데이터).
- 창·문은 벽 id 대신 `axis/line/offset`으로 저장해 방 수정 후에도 유지.

## 단축키
| 키 | 동작 |
|---|---|
| V / R / W / D / F | 선택 / 방 / 창 / 문 / 가구 도구 |
| Ctrl+Z / Ctrl+Shift+Z | 되돌리기 / 다시하기 |
| [ / ] | 선택한 가구 회전 |
| 방향키 (Shift) | 선택한 방 100mm(1m) 이동 · 창·가구는 절반 |
| Delete | 선택한 방·창·문·가구 삭제 |
| Esc | 도구 해제 · 선택 해제 |

## 진행
- [x] 1단계 골격: 프로젝트 세팅, 도메인 타입, 면적 계산, 2D 보기(이동·확대·선택), 반응형 레이아웃
- [x] 2단계 방 그리기·이동·크기 조절·스냅, mm 직접 입력, 겹침 방지, 단축키
- [x] 3단계 벽 자동 생성(외벽 200·내벽 120), 벽 열기(오픈형)
- [x] 4단계 창·문 배치(종류·폭·높이·창대, 경첩·여는 쪽), 벽 따라 끌기, 겹침 방지
- [x] 5단계 가구 17종, 방 종류별 기본 세트 자동 배치, 이동·회전
- [x] 6단계 치수선(전체·분할·선택 방), 되돌리기/다시하기
- [x] 7단계 3D: 도면 그대로 벽·바닥·천장·창·문·가구 생성, 회전·확대
- [x] 8단계 외장재 5종(절차 텍스처)·색, 지붕(평·박공·외쪽)·경사·색
- [x] 9단계 지붕 끄기, 실내 걷기(벽 충돌, 문 통과, 화면 버튼), 계절·시간대 햇빛
- [x] 10단계 기본 평면 6종(모듈러·전원주택·체류형 쉼터), 시리즈 탭·검색, 클릭 즉시 편집, 빈 도면
- [x] 11단계 저장·불러오기(이 기기 / Supabase), 이메일 로그인, 내 프로젝트·고객명·메모, 보기 전용 공유 링크
- [x] 12단계 데스크톱·태블릿·휴대폰 화면 정리, 자동 배포 설정, CI(테스트·빌드)

## 배포 (GitHub 저장소 연결 자동 배포)

`main` 에 머지되면 자동으로 빌드·배포됩니다. 처음 한 번만 아래처럼 연결하세요.
(루트의 개업식 초청장 페이지와는 **별도 사이트**로 만듭니다.)

### Netlify
1. Netlify → Add new site → Import an existing project → GitHub → 이 저장소 선택
2. **Base directory: `app`** (Build command·Publish directory 는 `app/netlify.toml` 이 채움)
3. (선택) Site settings → Environment variables 에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
4. Deploy

### Vercel
1. Vercel → Add New → Project → 이 저장소 Import
2. **Root Directory: `app`** (Framework: Vite 자동 인식, `app/vercel.json` 사용)
3. (선택) Environment Variables 에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
4. Deploy

## Supabase 연결 (로그인·기기 간 동기화)

환경변수가 없으면 프로젝트는 **이 기기 브라우저**에 저장되고, 공유 링크는 도면을 링크 안에 담아 서버 없이 동작합니다.

1. supabase.com 에서 프로젝트 생성
2. SQL Editor 에 `supabase/schema.sql` 붙여 넣고 실행 (테이블·본인만 접근 권한·공유 함수)
3. Authentication → URL Configuration → Site URL 에 배포 주소 등록 (이메일 로그인 링크가 돌아올 곳)
4. Project Settings → API 의 URL·anon key 를 배포 서비스 환경변수에 넣고 다시 배포
   - 로컬 개발은 `app/.env.local` 에 같은 값 (`.env.example` 참고)

## 2차 기능 연결 지점
| 기능 | 붙일 곳 |
|---|---|
| 위성 지도·대지 배치·건폐율 | 새 `src/site/` 모듈, `Plan` 에 `site` 필드 추가 |
| 제품 GLB 모델 | `Template.modelUrl` 추가, `viewer3d/buildHouse` 에서 외관을 GLB 로 대체 |
| 360° 실사 | `Template.panoramas`, 공유 화면 탭 추가 |
| 견적서·계약 PDF | `domain/area`·가구·창호 수량 집계 → PDF 생성 모듈 |
| 관리자(템플릿·자재) | `templates/catalog`·`catalog/*` 를 Supabase 테이블로 이전 |
