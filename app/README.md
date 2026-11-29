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
| `src/data` | 저장소(로컬 / Supabase) |
| `src/ui` | 화면 레이아웃·패널 |
| `docs/screens` | 단계별 화면 캡처 |

## 규칙
- 길이 단위는 모두 mm. 방 사각형은 **벽 중심선** 기준, 면적도 벽 중심선 기준.
- 벽은 저장하지 않고 방에서 계산(파생 데이터).
- 창·문은 벽 id 대신 `axis/line/offset`으로 저장해 방 수정 후에도 유지.

## 진행
- [x] 1단계 골격: 프로젝트 세팅, 도메인 타입, 면적 계산, 2D 보기(이동·확대·선택), 반응형 레이아웃
- [ ] 2단계 방 그리기·이동·크기 조절·스냅
- [ ] 3단계 벽 자동 생성·오픈벽
- [ ] 4~12단계 (창·문, 가구, 치수선·되돌리기, 3D, 외장·지붕, 1인칭·햇빛, 템플릿, 저장·공유, 배포)
