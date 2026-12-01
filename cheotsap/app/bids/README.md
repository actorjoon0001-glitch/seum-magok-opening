# /bids — 시공사 입찰 (예정)

아직 구현하지 않았습니다. 이 폴더에 `page.tsx`를 추가하면 `/bids` 경로가 생깁니다.

권장 구조:

```
app/bids/
├─ page.tsx             # 내 입찰 요청 목록
├─ [bidId]/page.tsx     # 견적 비교 화면
└─ new/page.tsx         # 사양서로 입찰 요청 만들기
components/bids/        # 견적 비교표, 공정별 지급 일정 등
lib/bids/               # 입찰·견적 데이터 모델
```

입찰 기능을 붙일 때는 Supabase Auth(로그인)와 테이블별 RLS 정책을 함께 설계하세요.
