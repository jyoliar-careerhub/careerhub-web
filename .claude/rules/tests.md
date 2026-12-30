---
paths:
  - "src/**/*.test.ts"
  - "src/**/*.test.tsx"
  - "src/test/**"
  - "vitest.config.mts"
---

# 테스트 규약 — 루프 층

## 파일의 자리

- **소스 옆에 둔다** — `conditions.ts` 옆에 `conditions.test.ts`.
- **인증 내부와 토큰 부착의 테스트는 `src/lib/auth` 안에 둔다.** 린트가 그 밖에서 인증 내부와 `setAccessTokenProvider`의 import를 거부한다.
- **환경은 확장자가 정한다** — `.test.ts`는 서버(Node), `.test.tsx`는 컴포넌트(jsdom).
- `test` · `expect` · `vi`는 `vitest`에서 import한다 — 전역을 켜지 않았다.

## 대역

대역은 둘이다. **둘 다 공통 설정(`src/test/setup.ts`)에서 한 번 세우고, 테스트마다 바꿔 끼우지 않는다** — 테스트가 하는 일은 세워진 대역에 값을 거는 것뿐이고, 테스트 사이의 정리도 공통 설정이 한다.

- **HTTP — undici `MockAgent`.** 전역 `fetch`를 `vi.fn()`으로 바꾸지 않는다. 백엔드의 응답은 `src/test/contract.ts`의 `mockComposer` · `mockAuthLedger`로 건다 — 경로 · 메서드 · 상태 코드를 적으면 파라미터와 응답 본문의 타입이 계약에서 따라온다. 인자는 요청 다음에 응답이고, 요청 파라미터가 없으면 `{}`를 적는다.

  ```ts
  mockComposer("get", "/categories", {}, 200, { categoriesBySite: [{ site: "jumpit" }] });
  mockComposer("get", "/companies", { query: { keyword: "카카오" } }, 200, {});
  ```

  - 걸어 두지 않은 요청은 네트워크로 나가지 않고 실패한다. `fetch`를 거치지 않는 길(`node:http` · `XMLHttpRequest`)은 소켓에서 막힌다.
  - 건 응답은 한 번 쓰이고 사라진다. 여러 번 부르는 코드에는 `.times(n)`을 붙인다.
  - 계약 밖의 것(선언되지 않은 상태 코드 · 깨진 본문 · Zitadel)만 `src/test/http.ts`의 `httpMock`으로 직접 건다.
- **세션 — `next/headers`의 `cookies()`를 메모리 가짜로 바꾼다.** 봉인 · 저장 · 갱신은 진짜 코드가 돈다. 아직 없다 — 처음 필요한 티켓이 공통 설정에 세운다.

**예외 하나 — 상대 URL을 쓰는 브라우저 쪽 코드(`src/lib/api/conditions-browser.ts`)는 대역이 아니라 모듈 교체로 다룬다.** Node의 `fetch`는 상대 URL(`/api/…`)을 jsdom에서도 받지 않는다(`ERR_INVALID_URL`). 그것을 부르는 컴포넌트의 테스트는 `vi.mock("@/lib/api/conditions-browser")`로 그 모듈을 바꾼다.

## 픽스처

- **테스트마다 손으로 쓴 최소값이다.** 그 테스트의 판정에 쓰이는 필드만 적는다 — Given은 사람이 읽고 승인하는 것이다. 운영 응답의 녹화물은 쓰지 않는다.
- **생성 타입으로 선언한다** — `mockComposer` · `mockAuthLedger`에 바로 적으면 타입이 걸린다. 변수로 뺄 때는 `const body: components["schemas"]["CategoriesResponse"] = { … }`로 선언한다. 계약이 바뀌면 `npm run check`가 낡은 픽스처를 잡는다 — `npm test`는 타입을 보지 않는다.

운영 응답에는 계약 타입이 말하지 않는 사정이 있다. 해당하는 코드를 테스트할 때 Given에 싣는다:

- **회사명에 괄호가 붙는다** — `원프레딕트(onepredict)`. 원천의 검색은 괄호가 든 이름을 찾지 못한다.
- **직군의 순서가 호출마다 다르다** — 정렬된 입력만 주면 정렬이 빠져도 통과한다.
- **빈 필드는 생략된다** — `[]`나 `""`가 아니라 키 자체가 없다(proto `omitempty`).

## 루프 밖에 둔 것

- **비동기 서버 컴포넌트의 렌더** — Vitest가 지원하지 않는다. 판정을 `lib/`로 두고 그것을 테스트한다. 화면은 e2e가 본다.
- **서버 캐시의 유지 시간**(`next: { revalidate }`) — Next 런타임의 것이라 테스트의 `fetch`는 무시한다.
