# 🌲 앵그리워드 — 직장인 대나무숲

상사한테 못 한 말을 숲에 외치면, AI가 그 사람이 되어 싹싹 빌거나 통쾌하게 망신당해 주는 모바일 웹 서비스입니다.

- 기획서: [docs/superpowers/specs/2026-11-29-angry-word-design.md](docs/superpowers/specs/2026-11-29-angry-word-design.md)
- 1차 구현 계획: [docs/superpowers/plans/2026-11-29-angry-word-mvp.md](docs/superpowers/plans/2026-11-29-angry-word-mvp.md)

## 기술 스택

Next.js 16 (App Router, Cache Components) · Tailwind CSS 4 · AI SDK 7 + Vercel AI Gateway (`anthropic/claude-haiku-5.5`) · Supabase (Postgres) · Vitest

## 로컬 실행

```bash
npm install
cp .env.example .env.local   # 값은 비워 둬도 실행됩니다
npm run dev
```

- **환경변수를 비워 두면** 저장소는 프로세스 메모리(서버 재시작 시 초기화)로, AI는 미리 써 둔 기본 답변으로 동작합니다.
- 실제 AI를 쓰려면 `AI_GATEWAY_API_KEY`를 넣으세요 (Vercel 대시보드 → AI Gateway → API Keys).
- 실제 DB를 쓰려면 Supabase 값 3개를 넣으세요.

```bash
npm test        # 단위·API·컴포넌트 테스트
npm run lint
npm run build
```

## Supabase 설정

1. Supabase 프로젝트를 만들고 SQL Editor에서 [supabase/migrations/0001_init.sql](supabase/migrations/0001_init.sql)을 실행합니다.
2. `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`를 환경변수로 넣습니다.
   - 모든 DB 접근은 서버(service role)로만 합니다. anon 키로는 어떤 테이블도 읽을 수 없도록 RLS 정책을 두지 않았습니다.
3. 신고 3회로 숨겨진 글은 `rants.hidden = true`입니다. 1차에는 관리자 화면이 없으니 Supabase 대시보드에서 검토 후 `hidden`을 되돌리거나 행을 삭제하세요.

## Vercel 배포

1. GitHub 저장소를 Vercel에 연결합니다.
2. 환경변수 설정:

| 이름 | 필수 | 설명 |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase 프로젝트 URL |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | 서버 전용 키. 절대 클라이언트에 노출 금지 |
| `IP_HASH_SALT` | 선택 | IP 해시용 솔트. 없으면 Supabase 연동이 넣어 주는 `SUPABASE_JWT_SECRET`을 사용 |
| `AI_GATEWAY_API_KEY` | 선택 | Vercel 배포에서는 OIDC로 자동 인증되므로 보통 불필요 |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | 선택 | `ca-pub-...` AdSense 승인 후 입력. 비우면 광고 미노출 |
| `NEXT_PUBLIC_ADSENSE_SLOT_FEED` / `_RESULT` | 선택 | AdSense 광고 단위 ID |

> ⚠️ Supabase 값 없이 배포하면 메모리 저장소로 동작해 글이 인스턴스마다 따로 저장되고 사라집니다. 운영 배포 전 반드시 설정하세요.

## 구조

```
src/app/            화면과 API 라우트
src/lib/domain.ts   대상·반응 스타일·제한값
src/lib/mask.ts     실명·회사명·연락처 마스킹
src/lib/quota.ts    하루 무료 횟수 (기기 3회, IP 20회, 서울 자정 기준). 현재는 꺼져 있음 — src/lib/domain.ts의 LIMITS.quotaEnabled를 true로 바꾸면 켜짐
src/lib/ai/         프롬프트, 안전 분류, 반응 스트리밍
src/lib/handlers/   게시·공감·신고·삭제 API 로직
src/lib/repo/       저장소 인터페이스 (memory / supabase)
supabase/migrations DB 스키마
```

## 출시 전 확인 필요

- [ ] 이용약관·개인정보처리방침 법률 검토 (현재 초안). 운영자 연락처와 데이터 보관 기간 기재
- [ ] 서비스명 확정 (현재 가칭 "앵그리워드")
- [ ] PWA 아이콘(192/512px) 제작 후 `src/app/manifest.ts`에 추가
- [ ] AdSense 신청·승인

## 2차 범위 (예정)

- 카카오 로그인 (Supabase Auth), 로그인 시 하루 5회
- 분노 포인트 충전 결제 (웹: 토스페이먼츠 등, 앱: 인앱결제)
- 특수 반응 (👑 회장님 등판, 👵 부장 엄마 등판, 📺 9시 뉴스 보도) — 1차에서 클릭 수를 `events` 테이블에 기록 중
- 보상형 광고로 추가 생성
- 신고 글 관리자 검토 화면
- Capacitor로 앱 스토어 출시
