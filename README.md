# ReThinking! — 다시 생각해볼래?

내 포트폴리오를 3D 마을의 정원으로 보여 주고, 팀의 손실 탐지 모델(서서히·급락·반박)이 짚은 신호를 마을 캐릭터의 말로 전하는 투자 교육 웹앱이다. 유저는 신호를 보고 판단을 기록하고, 그 판단은 30일·90일 뒤 실제 종가로 채점된다. 매매를 권하거나 가격을 예측하지 않는다.

- 프런트엔드: React 19 + React Three Fiber(three.js), TypeScript, vinext(Next.js 호환 빌드)
- 백엔드: Supabase(PostgreSQL, RLS, Edge Functions, Realtime)
- 모델·데이터 파이프라인: [investment-evidence-system](https://github.com/jihaein/investment-evidence-system) 저장소
- 배포: Netlify(정적 사이트) + Supabase

## 실행

Node.js 22.13 이상, pnpm 11이 필요하다(`corepack enable`이면 `package.json`의 버전을 쓴다).

```bash
corepack enable
pnpm install
pnpm dev                 # http://127.0.0.1:5173
```

서버 없이도 돌아간다. 로그인하지 않으면 정원은 이 기기에만 저장되고, 서버가 필요한 기능(보리 대화, 캡처 읽기 등)은 로그인 후에 열린다. Supabase에 붙이려면 `.env.local`에 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`를 넣는다(서버 설정은 `docs/server.md`).

확인용 주소 옵션:

| 주소 | 동작 |
| --- | --- |
| `/?demo` | 예시 7종목 정원 |
| `/?reset` | 저장을 지우고 처음부터 |
| `/?weather=clear` | 날씨 고정 (기본은 그날 시장 지수) |
| `/?hour=14` | 마을 시간을 그 시각에 고정 |
| `/editor` | 오늘의 관측소 콘텐츠 편집 화면 |
| `/mts` | 연습 계좌 화면 (증권사 앱에 들어간 모습은 `/mts?demo=broker`) |

## 검사

```bash
node node_modules/typescript/bin/tsc --noEmit   # 타입 검사
pnpm test:unit                                  # 계산 로직 단위 테스트 (node:test)
pnpm test:e2e                                   # 화면 테스트 (Playwright, 데스크톱 1400×1050 · 모바일 375×812)
pnpm build                                      # 빌드
```

e2e는 개발 서버가 없으면 직접 띄운다. 3D 화면의 상태는 `window.__proto3d` 훅으로 검사한다.

## 폴더 구조

```
app/
├── page.tsx · layout.tsx · pwa.tsx   진입점 (앱으로 설치 가능한 PWA)
├── garden/          3D 마을과 화면 UI
│   ├── GardenApp.tsx   앱 본체: 저장 상태, 화면 전환, 3D 장면과 DOM UI 연결
│   ├── Scene3D.tsx · World3D.tsx · Village3D.tsx · Interior3D.tsx …   3D 장면 (React Three Fiber)
│   ├── look.ts         색·빛·카메라 같은 룩 값 한 곳
│   ├── models.ts       3D 모델 파일 목록 (바꿔 끼우는 곳)
│   ├── places.ts       마을 안 위치와 길찾기
│   ├── state.ts        저장 구조와 마이그레이션
│   ├── supabase.ts · server.ts · sync.ts   서버 연결, 로그인, 저장 동기화
│   ├── ui/             시트·대화·상점·수업 같은 화면 조각
│   ├── game/           관측소 원정 · 오늘의 관측소
│   └── editor/         콘텐츠 편집 화면 (/editor)
├── core/            화면과 무관한 계산 로직 (단위 테스트 대상)
│   ├── model.ts · judgment.ts · model-signals.ts   보유 종목 상태, 판단 채점, 모델 신호 해석
│   ├── ledger.ts · land.ts · wardrobe.ts · virtual.ts   코인 경제, 땅·건물, 옷장, 모의투자
│   ├── jigi/           투자일지
│   ├── llm1/           보리 대화 엔진 (Edge Function에서도 쓴다)
│   ├── game/           관측소 게임 규칙과 오늘의 관측소
│   ├── content/        콘텐츠 파이프라인 (공시·뉴스·시세 공급자)
│   ├── timing.ts       시간값 한 곳
│   └── sound.ts        효과음 합성과 소리 자리 목록
├── content/         대사, 퀴즈, 데모 데이터, 캐릭터 설정
└── mts/             연습 계좌 화면 (/mts)

db/
├── schema.sql · migrations/   Supabase 스키마 (번호 순서대로 적용)
└── functions/       Edge Functions (보리 대화, 일지 LLM, 뉴스, 캡처 읽기, 퀘스트)

public/
├── models/          3D 모델(.glb), 출처는 models/CREDITS.md
├── audio/master/    거장의 집 음성
├── game/packs/      관측소 원정 문제 팩 (tools/game/build-packs.mjs가 만든다)
├── arcade/          오락실 미니게임
└── brand/           로고와 앱 아이콘

tests/
├── *.test.mjs       단위 테스트 (load-app.mjs가 app/의 TypeScript를 불러온다)
└── e2e/             Playwright 테스트

tools/
├── blender/         3D 모델 생성 스크립트 (Blender 파이썬)
├── build-functions.mjs   Edge Function 번들 (db/functions/*/bundle.js)
├── content/ · game/      콘텐츠 팩, 관측소 문제 팩 생성
├── voice/           거장의 집 음성 생성 (ElevenLabs)
└── news-dev.mjs     뉴스 Edge Function 로컬 대역

docs/                설계 문서 (아래)
scripts/ · lib/ · worker/   빌드·호스팅 설정
```

## 데이터 흐름

1. 유저가 종목을 정원에 심으면 종목 코드와 매수일이 Supabase에 저장된다.
2. 모델 저장소의 GitHub Actions(Supabase pg_cron이 평일 하루 세 번 호출)가 보유 종목을 읽어 서서히 모델 판정을 계산하고 `holding_signals`에, KRX 종가를 `price_daily`에 올린다.
3. 앱은 로그인한 유저 자기 행만 읽어(RLS) 분석가 대사와 근거 숫자로 보여 준다.
4. 유저의 판단은 30일·90일 뒤 실제 종가로 채점된다.

모델과 앱은 서로 직접 부르지 않고 DB 테이블만 약속으로 둔다.

## 원칙

- 대사에 매매 권유("팔아", "사")와 가격 예측("오를 거야")을 넣지 않는다. 모델이 본 것을 말하고 판단은 유저에게 둔다.
- 코인은 수익률로 주지 않는다. 기록·복기·학습 같은 행동에만 준다.
- 실제 주문·거래는 연결하지 않는다.
- 비밀값은 코드에 두지 않는다. 서버 키는 Supabase Secrets와 GitHub Secrets에만 둔다.

## 문서

| 문서 | 내용 |
| --- | --- |
| `docs/user-workflow.md` | 유저 워크플로우와 기획 기준 |
| `docs/house-village.md` | 집과 마을의 3D 상호작용 설계 |
| `docs/game.md` | 관측소 원정 게임 설계 |
| `docs/server.md` | Supabase 설정, 마이그레이션, Edge Functions 배포 |
| `docs/deploy.md` | Netlify 배포 |
| `docs/sound-map.md` | 소리 자리 목록 (`app/core/sound.ts`의 `SLOTS`와 같아야 한다. 단위 테스트가 검사) |
