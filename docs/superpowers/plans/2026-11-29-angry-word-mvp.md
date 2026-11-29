# 앵그리워드 1차 MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 로그인 없이 "대상 선택 → 할 말 입력 → AI 반응 → 숲 게시/공감"이 되는 모바일 우선 웹(PWA)을 Vercel에 배포 가능한 상태로 만든다.

**Architecture:** Next.js App Router 단일 앱. 쓰기는 모두 Route Handler(서버)를 거치고 저장소는 `Repo` 인터페이스 뒤에 Supabase 구현과 테스트용 인메모리 구현을 둔다. AI는 AI SDK + Vercel AI Gateway(모델 문자열)로 호출하고, 안전 분류 → 반응 스트리밍 순서로 처리한다.

**Tech Stack:** Next.js(최신 안정, App Router, TypeScript), Tailwind CSS, AI SDK 7(`ai`), `@supabase/supabase-js`, Vitest + Testing Library, Node 22+.

**Spec:** `docs/superpowers/specs/2026-11-29-angry-word-design.md`

## Global Constraints

- Next.js 코드를 쓰기 전에 `node_modules/next/dist/docs/`, AI SDK는 `node_modules/ai/docs/`의 해당 버전 문서를 확인한다(기억한 API 사용 금지).
- `export const runtime = 'edge'` 사용 금지 (Node.js 런타임).
- AI 모델은 게이트웨이 문자열 `anthropic/claude-haiku-5.5` 하나를 `src/lib/ai/model.ts`의 상수로만 참조한다. provider 전용 패키지 미사용.
- 모바일 우선: 375px 기준, 좌우 여백 16px, 가로 스크롤 없음.
- 모든 사용자 노출 문구는 한국어.
- 할 말 입력 최대 500자, 호칭 최대 20자.
- 비로그인 무료 생성: 기기당 하루 3회. 하루 기준은 `Asia/Seoul` 자정.
- 공개 글은 반드시 마스킹본(`masked_content`, `masked_ai_response`)만 노출한다. 원문은 작성 기기에서만 조회 가능.
- AI 자신은 욕설을 쓰지 않고, 훈계·양비론 금지.
- 비밀 값은 `.env.local`과 Vercel env로만 관리하고 `.env.example`에 키 이름만 둔다.

## Review Focus

1. **빈 입력·공백만 입력·500자 초과·이모지만 입력** → 서버에서 400과 한국어 오류, 무료 횟수 차감 없음. (Task 4 테스트)
2. **AI 호출 실패/타임아웃** → 횟수 차감 없이 "AI가 잠시 도망갔어요. 다시 시도해 주세요" 표시, rant 미저장. (Task 4 테스트)
3. **쿠키 없는 첫 요청 / 쿠키 삭제 후 재요청** → 새 기기 ID 발급, 같은 IP에서 하루 20회 초과 시 차단(쿠키 삭제 우회 방지). (Task 3 테스트)
4. **같은 기기가 같은 글에 공감 연타** → 종류별 1회만 집계, 두 번째는 토글 해제. (Task 6 테스트)
5. **마스킹이 이미 마스킹된 `김○○`를 다시 깨거나, 호칭 "김부장"이 본문에 그대로 남음** → 호칭 문자열은 본문·반응 모두에서 치환, 재마스킹은 멱등. (Task 2 테스트)

---

## File Structure

```
src/
  app/
    layout.tsx                 하단 탭바, 메타, PWA manifest 링크
    page.tsx                   홈 = 화풀이 작성 + 인기글 미리보기
    result/[id]/page.tsx       결과(작성 기기만)
    forest/page.tsx            숲 목록
    forest/[id]/page.tsx       글 상세(SSR, OG)
    forest/[id]/opengraph-image.tsx
    me/page.tsx                내 기록
    terms/page.tsx, privacy/page.tsx
    manifest.ts
    api/rant/route.ts          POST 생성(스트리밍)
    api/rant/[id]/publish/route.ts   POST 게시(마스킹 미리보기/확정)
    api/posts/route.ts         GET 목록
    api/posts/[id]/reaction/route.ts POST 공감 토글
    api/posts/[id]/report/route.ts   POST 신고
    api/events/route.ts        POST 잠금 기능 클릭 기록
  lib/
    domain.ts                  타입·상수(대상, 스타일, 제한값)
    mask.ts                    마스킹
    actor.ts                   기기 ID 쿠키, IP 해시
    quota.ts                   무료 횟수
    ai/model.ts, ai/prompts.ts, ai/safety.ts, ai/react.ts
    repo/types.ts, repo/memory.ts, repo/supabase.ts, repo/index.ts
    ranking.ts                 공감순·주간 사이다
  components/
    TabBar.tsx, TargetChips.tsx, StyleChips.tsx, RantForm.tsx,
    ReactionView.tsx, PostCard.tsx, ReactionButtons.tsx,
    PublishSheet.tsx, AdSlot.tsx, LockedSpecials.tsx, CrisisNotice.tsx
supabase/migrations/0001_init.sql
tests/ (src 구조를 따라 *.test.ts)
```

---

### Task 1: 프로젝트 골격 + 도메인 상수

**Files:**
- Create: Next.js 스캐폴드, `src/lib/domain.ts`, `src/components/TabBar.tsx`, `src/app/layout.tsx`, `src/app/manifest.ts`, `vitest.config.ts`, `.env.example`
- Test: `tests/lib/domain.test.ts`

**Interfaces:**
- Produces:
  - `type TargetType = 'boss'|'peer'|'junior'|'client'|'company'|'custom'`
  - `type ReactionStyle = 'kneel'|'sob'|'cider'|'random'`
  - `type SafetyLabel = 'ok'|'private_only'|'crisis'`
  - `TARGETS: {type: TargetType; emoji: string; label: string}[]` (💼 상사 / 👥 동료 / 🧑‍💼 후배 / 🤝 거래처·고객 / 🏢 회사 그 자체 / ✏️ 직접 입력)
  - `STYLES: {style: ReactionStyle; emoji: string; label: string; desc: string}[]` (🙇 무릎 꿇기 / 😭 오열 사과 / 🎬 사이다 엔딩 / 🎲 랜덤)
  - `LIMITS = { contentMax: 500, labelMax: 20, freePerDayDevice: 3, freePerDayIp: 20, reportHideThreshold: 3 }`
  - `resolveStyle(s: ReactionStyle, rand?: () => number): Exclude<ReactionStyle,'random'>`

- [ ] **Step 1:** `npx create-next-app@latest . --ts --tailwind --app --src-dir --eslint --use-npm --yes`, 이어 `npm i ai @supabase/supabase-js` 및 `npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react`. `package.json`에 `"test": "vitest run"`.
- [ ] **Step 2: 실패 테스트** — `resolveStyle('random', () => 0)`은 `'kneel'`, `() => 0.99`는 `'cider'`; `resolveStyle('sob')`는 `'sob'`; `TARGETS.length === 6`, `LIMITS.freePerDayDevice === 3`.
- [ ] **Step 3:** `npm test` → FAIL(모듈 없음).
- [ ] **Step 4:** `domain.ts` 구현. `layout.tsx`에 하단 탭바(🌲 숲 `/forest` / ✍️ 화풀이 `/` / 🙋 내 기록 `/me`), 대나무 그린 톤 CSS 변수, `max-w-[480px] mx-auto px-4`. `manifest.ts`는 name "앵그리워드", display `standalone`, theme_color 그린. `.env.example`: `AI_GATEWAY_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `IP_HASH_SALT`, `NEXT_PUBLIC_ADSENSE_CLIENT`.
- [ ] **Step 5:** `npm test` PASS, `npm run build` 성공.
- [ ] **Step 6:** Commit `feat: 프로젝트 골격과 도메인 상수`

### Task 2: 마스킹

**Files:** Create `src/lib/mask.ts` · Test `tests/lib/mask.test.ts`

**Interfaces:**
- Produces: `maskText(text: string, opts?: { extraTerms?: string[]; names?: string[] }): string`

규칙: 전화번호 → `***-****-****`, 이메일 → `***@***`, `extraTerms`(호칭 등)와 `names`(AI가 추출한 인명·회사명)를 정확 일치 치환 — 한글 인명은 첫 글자 + `○○`, 그 외(회사명)는 `○○회사`. `○`이 포함된 토큰은 건드리지 않는다(멱등).

- [ ] **Step 1: 실패 테스트**
  - `maskText('010-1234-5678로 연락')` → `'***-****-****로 연락'`
  - `maskText('a@b.com')` → `'***@***'`
  - `maskText('김철수 부장 진짜', { names: ['김철수'] })` → `'김○○ 부장 진짜'`
  - `maskText('삼성전자 다님', { names: ['삼성전자'] })` → `'○○회사 다님'`
  - `maskText('김부장 싫어', { extraTerms: ['김부장'] })` → `'김○○ 싫어'`
  - 멱등: `maskText(maskText(x, o), o) === maskText(x, o)`
- [ ] **Step 2:** FAIL 확인 → **Step 3:** 구현 → **Step 4:** PASS → **Step 5:** Commit `feat: 개인정보 마스킹`

(인명/회사명 판별: 2~4자 한글이고 흔한 성씨(김이박최정강조윤장임 등)로 시작하면 인명, 아니면 회사명.)

### Task 3: 기기 식별 + 무료 횟수 + 저장소

**Files:** Create `src/lib/actor.ts`, `src/lib/quota.ts`, `src/lib/repo/{types,memory,supabase,index}.ts`, `supabase/migrations/0001_init.sql` · Test `tests/lib/quota.test.ts`, `tests/lib/repo-memory.test.ts`

**Interfaces:**
- Produces:
  - `getActor(req: Request): { deviceId: string; ipHash: string; isNew: boolean }` / `actorCookie(deviceId): string` (Set-Cookie 값, `aw_did`, httpOnly, 1년)
  - `seoulDate(now?: Date): string` (`YYYY-MM-DD`)
  - `checkQuota(repo: Repo, actor, now?): Promise<{ allowed: boolean; remaining: number }>` / `consumeQuota(repo, actor, now?): Promise<void>`
  - `interface Repo`:
    - `insertRant(r: NewRant): Promise<Rant>` / `getRant(id): Promise<Rant|null>`
    - `publishRant(id, masked: {content: string; aiResponse: string}): Promise<void>`
    - `listPosts(q: {sort: 'hot'|'new'; target?: TargetType; cursor?: string; limit: number}): Promise<{items: Post[]; nextCursor?: string}>`
    - `weeklyTop(now: Date, n: number): Promise<Post[]>`
    - `toggleReaction(postId, actorKey, type: 'same'|'cider'): Promise<{same: number; cider: number; active: boolean}>`
    - `addReport(postId, actorKey, reason): Promise<{hidden: boolean}>`
    - `getUsage(actorKey, date): Promise<number>` / `incUsage(actorKey, date): Promise<void>`
    - `listRantsByDevice(deviceId): Promise<Rant[]>`
    - `logEvent(name: string, actorKey: string): Promise<void>`
  - `Rant`: `{id, deviceId, targetType, targetLabel, content, style, aiResponse, safety: SafetyLabel, isPublic, maskedContent?, maskedAiResponse?, createdAt}`; `Post`: 공개 필드만 `{id, targetType, targetLabel(마스킹), maskedContent, maskedAiResponse, same, cider, publishedAt}`
  - `getRepo(): Repo` — 환경변수 없으면 memory, 있으면 supabase.

- [ ] **Step 1: 실패 테스트(quota)** — 같은 deviceId 3회 consume 후 `allowed=false, remaining=0`; 다음 날(`seoulDate` 기준, UTC 15:00 경계) 다시 3; deviceId만 바꿔 같은 ipHash로 20회 consume 후 21번째 `allowed=false`.
- [ ] **Step 2: 실패 테스트(repo memory)** — 공감 토글 두 번이면 count 0·`active=false`; 신고 3회 째 `hidden=true`이고 `listPosts`에서 사라짐; `listPosts({sort:'hot'})`은 `same+cider` 내림차순; `weeklyTop`은 7일 초과 글 제외.
- [ ] **Step 3:** FAIL → **Step 4:** 구현. 마이그레이션 SQL은 스펙 8절 테이블(`rants`, `reactions`, `reports`, `usage_daily`, `events`) + 공감 수 캐시 컬럼(`same_count`, `cider_count`, `hidden`), RLS: `rants`는 `is_public and not hidden`만 anon select, 쓰기 정책 없음(service role 전용). `supabase.ts`는 같은 Repo를 service role 클라이언트로 구현(토글/카운트는 SQL 함수 `toggle_reaction` 하나로 원자 처리).
- [ ] **Step 5:** PASS → **Step 6:** Commit `feat: 기기 식별, 무료 횟수, 저장소`

### Task 4: AI 반응 생성 API

**Files:** Create `src/lib/ai/{model,prompts,safety,react}.ts`, `src/app/api/rant/route.ts` · Test `tests/lib/ai/prompts.test.ts`, `tests/api/rant.test.ts`

**Interfaces:**
- Consumes: Task 1 타입, Task 3 `getActor/checkQuota/consumeQuota/Repo`
- Produces:
  - `MODEL = 'anthropic/claude-haiku-5.5'`
  - `buildSystemPrompt(input: {targetType; targetLabel?; style: Exclude<ReactionStyle,'random'>}): string`
  - `classify(content: string, model?): Promise<{label: SafetyLabel; names: string[]}>` (구조화 출력, `names`는 마스킹용 인명/회사명)
  - `streamReaction(input, model?)` → AI SDK 스트림 결과
  - `POST /api/rant` body `{targetType, targetLabel?, content, style}` → 200 텍스트 스트림, 헤더 `x-rant-id`, `x-safety`, `x-remaining`; 429 `{error:'오늘 무료 횟수를 다 썼어요'}`; 400 유효성 오류; `crisis`면 스트림 대신 200 JSON `{crisis: true}` (횟수 차감 없음).

프롬프트 필수 내용(스펙 6.3): 너는 "{대상}" 역할, 사용자 편에서 완전히 항복/망가짐, 직장인 밈(법카·칼퇴·연차·회식) 활용, 3~6문장, 욕설 금지, 훈계·양비론 금지, 실명은 호칭으로만. 스타일별 지시: kneel=비굴하게 싹싹 빔, sob=과장된 눈물의 반성문, cider=대상이 망신당하거나 벌받는 짧은 상황극(3인칭 내레이션 허용).

- [ ] **Step 1: 실패 테스트(prompts)** — 각 style의 프롬프트에 해당 지시 키워드 포함, 공통으로 `'욕설'`·`'훈계'` 금지 문구 포함, `targetLabel`이 주어지면 포함.
- [ ] **Step 2: 실패 테스트(route)** — `ai/test`의 mock 모델을 주입(route는 `createRantHandler(deps: {repo; model})`를 export하고 `POST = createRantHandler(default)`):
  - 정상 → 200, 스트림 본문 = mock 텍스트, repo에 rant 저장(`aiResponse` 전체), usage 1 증가
  - content `'   '` / 501자 → 400, usage 0
  - mock이 throw → 502 `{error:'AI가 잠시 도망갔어요. 다시 시도해 주세요'}`, usage 0, rant 없음
  - usage 3 상태 → 429
  - classify `crisis` → `{crisis:true}`, usage 0
- [ ] **Step 3:** FAIL → **Step 4:** 구현(`streamText`의 `onFinish`에서 rant 저장과 `consumeQuota`; 실패 시 둘 다 안 함. 첫 방문이면 Set-Cookie). → **Step 5:** PASS → **Step 6:** Commit `feat: AI 반응 생성 API`

### Task 5: 화풀이 작성 화면 + 결과 화면

**Files:** Create `src/components/{TargetChips,StyleChips,RantForm,ReactionView,CrisisNotice,LockedSpecials}.tsx`, `src/app/page.tsx`, `src/app/result/[id]/page.tsx`, `src/app/api/events/route.ts` · Test `tests/components/RantForm.test.tsx`

**Interfaces:**
- Consumes: `POST /api/rant`, `TARGETS/STYLES/LIMITS`, `Repo.getRant/logEvent`
- Produces: 결과 화면의 "📢 숲에 올리기" 버튼이 Task 6 `PublishSheet`를 연다(`<PublishSheet rantId>`).

동작: 대상 칩(필수) → 호칭(선택, 20자) → 텍스트(placeholder "참지 말고 다 적으세요. 여긴 숲이에요 🌲", 카운터 n/500) → 스타일 칩(기본 🎲) → "🌲 숲에 외치기" 버튼. 스트리밍 텍스트를 말풍선으로 표시, 남은 무료 횟수 표시. 결과 액션: 😆 후련함 +1(localStorage 누적, try/catch), 🔄 더 빌게 하기(재요청), 📢 숲에 올리기(`x-safety==='private_only'`면 비활성 + "이 글은 나만 볼 수 있어요"), 🖼 카드 저장(Web Share API, 미지원 시 텍스트 복사). 429면 보상형 광고 버튼 대신 "내일 다시 와요 🌙"(광고 승인 전). `crisis`면 `CrisisNotice`(공감 문구 + 자살예방상담 109, 정신건강위기상담 1577-0199). `LockedSpecials`: 👑 회장님 등판 / 👵 부장 엄마 등판 / 📺 9시 뉴스 보도를 "🔒 곧 출시"로 표시, 클릭 시 `POST /api/events {name:'locked_special:<id>'}`.
`/result/[id]`: 쿠키 deviceId가 작성자와 다르면 404.

- [ ] **Step 1: 실패 테스트** — 대상 미선택 시 제출 버튼 disabled; 501자 입력 불가(maxLength); 제출 시 fetch body에 `{targetType, content, style:'random'}`; 429 응답이면 "오늘 무료 횟수를 다 썼어요" 노출.
- [ ] **Step 2:** FAIL → **Step 3:** 구현 → **Step 4:** PASS, `npm run dev`로 375px에서 작성→스트리밍 확인 → **Step 5:** Commit `feat: 화풀이 작성과 결과 화면`

### Task 6: 숲 (게시·목록·상세·공감·신고)

**Files:** Create `src/lib/ranking.ts`, `src/components/{PublishSheet,PostCard,ReactionButtons}.tsx`, `src/app/api/rant/[id]/publish/route.ts`, `src/app/api/posts/route.ts`, `src/app/api/posts/[id]/{reaction,report}/route.ts`, `src/app/forest/page.tsx`, `src/app/forest/[id]/page.tsx`, `src/app/forest/[id]/opengraph-image.tsx` · Test `tests/api/publish.test.ts`, `tests/api/reaction.test.ts`

**Interfaces:**
- Consumes: `maskText`, `classify().names`(publish 시 재분류해 names 획득), Repo 메서드
- Produces:
  - `POST /api/rant/[id]/publish` body `{confirm: boolean}` → `confirm:false`면 `{maskedContent, maskedAiResponse, maskedLabel}` 미리보기, `true`면 게시 후 `{postId}`. 작성 기기 아님 → 403, `private_only` → 422, 이미 게시 → 409.
  - `GET /api/posts?sort=hot|new&target=&cursor=` → `{items: Post[], nextCursor?}` (limit 20)
  - `POST /api/posts/[id]/reaction` `{type:'same'|'cider'}` → `{same, cider, active}`
  - `POST /api/posts/[id]/report` `{reason}` → `{ok:true}` (같은 기기 중복 신고는 무시)

화면: `/forest` 탭 🔥 공감순(기본)/🆕 최신순 + 대상 필터 칩, 상단 🏆 이번 주 사이다(`weeklyTop(now,5)`), 무한 스크롤, 8개마다 `<AdSlot>`(Task 7). 카드: 대상 라벨, 분노 글, AI 반응 말풍선, 🙋 나도 당함 n / 😆 사이다 n, ⋯ 신고. `/forest/[id]`는 서버 렌더 + `generateMetadata`(제목 = 마스킹 분노 글 앞 30자) + OG 이미지(분노 글 + 반응 앞부분, 그린 배경).

- [ ] **Step 1: 실패 테스트(publish)** — 미리보기에 원 호칭·인명이 남지 않음(`names:['김철수']`, label `'김부장'`); 다른 기기 403; `private_only` 422; 확정 후 `listPosts`에 마스킹본만 존재(원문 필드 없음).
- [ ] **Step 2: 실패 테스트(reaction)** — 같은 기기 `same` 2회 → `{same:0, active:false}`; `same`과 `cider`는 독립 집계.
- [ ] **Step 3:** FAIL → **Step 4:** 구현 → **Step 5:** PASS, dev에서 게시→목록→공감→상세 확인 → **Step 6:** Commit `feat: 숲 게시판`

### Task 7: 내 기록·약관·광고 슬롯·홈 인기글

**Files:** Create `src/app/me/page.tsx`, `src/app/terms/page.tsx`, `src/app/privacy/page.tsx`, `src/components/AdSlot.tsx`; Modify `src/app/page.tsx`(하단 인기글 3개) · Test `tests/components/AdSlot.test.tsx`

**Interfaces:**
- Consumes: `Repo.listRantsByDevice`, `listPosts({sort:'hot',limit:3})`
- Produces: `<AdSlot slot: 'feed'|'result' />` — `NEXT_PUBLIC_ADSENSE_CLIENT` 없으면 아무것도 렌더하지 않음.

`/me`: 내 작성 목록(공개/비공개 배지, 비로그인 기기 기준 삭제 버튼), 😆 후련함 누적(localStorage). 약관/개인정보처리방침: 익명 기기 쿠키, IP 해시 저장, AI 처리 위탁, 광고 쿠키, 마스킹·신고 정책, 게시물 책임 고지(실존 인물 특정 금지)를 담은 초안. 법률 검토가 필요하다는 점은 README에 기록한다. 신고로 숨겨진 글의 관리자 검토 화면은 2차로 미루고, 1차는 Supabase 대시보드에서 `hidden` 플래그를 직접 관리한다. 결과 화면 하단과 숲 8개마다 AdSlot 배치. 푸터에 면책 문구 "이 숲의 반응은 모두 AI가 지어낸 유머예요. 실제 인물·회사와 무관합니다."

- [ ] **Step 1: 실패 테스트** — env 미설정 시 AdSlot이 null 렌더; 설정 시 `ins.adsbygoogle` 존재.
- [ ] **Step 2:** FAIL → **Step 3:** 구현(+ `/me` 삭제는 `DELETE /api/rant/[id]` 작성 기기만, Repo에 `deleteRant(id, deviceId): Promise<boolean>` 추가) → **Step 4:** PASS → **Step 5:** Commit `feat: 내 기록, 약관, 광고 슬롯`

### Task 8: 배포 준비

**Files:** Create `README.md`; Modify 필요 시 설정

- [ ] **Step 1:** README에 로컬 실행(`npm i`, `.env.local`, `npm run dev`), Supabase 마이그레이션 적용 방법, Vercel 배포 및 env 목록, AI Gateway 키 발급, 2차 범위(카카오 로그인·충전·특수 반응·보상형 광고), 약관 법률 검토 필요 사항을 기록.
- [ ] **Step 2:** `npm run lint && npm test && npm run build` 모두 성공.
- [ ] **Step 3:** 모바일 375px에서 전체 플로우(작성→결과→게시→숲 공감→상세 공유→내 기록 삭제) 수동 확인. Supabase env 없이 memory repo로 동작 확인.
- [ ] **Step 4:** Commit `docs: README와 배포 안내`
