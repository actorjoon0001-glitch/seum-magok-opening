# /design — 3D 설계 (예정)

아직 구현하지 않았습니다. 이 폴더에 `page.tsx`를 추가하면 `/design` 경로가 생깁니다.

권장 구조:

```
app/design/
├─ page.tsx            # 설계 진입 화면
├─ [projectId]/page.tsx # 저장된 설계 편집
└─ land/page.tsx       # 내 땅에 얹어보기
components/design/     # 3D 뷰어, 평면 편집기 등 (예: three.js / react-three-fiber)
lib/design/            # 평면·사양 데이터 모델
```
