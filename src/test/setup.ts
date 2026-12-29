import { afterEach } from "vitest";

import {
  AUTH_SERVICE_ORIGIN,
  blockSockets,
  COMPOSER_ORIGIN,
  installHttpMock,
} from "./http";

/** 모든 테스트 파일보다 먼저 돈다 — 개별 테스트가 잊어도 네트워크로 나가지 않는다. */
blockSockets();
installHttpMock();
// 한 테스트의 Given이 다음 테스트로 새지 않는다.
afterEach(installHttpMock);

// `src/lib/api/client.ts`가 import 시점에 읽는다 — 셸의 env에 흔들리지 않게 고정한다.
process.env.API_BASE_URL = COMPOSER_ORIGIN;
process.env.AUTH_SERVICE_BASE_URL = AUTH_SERVICE_ORIGIN;

// 컴포넌트 환경에서만 — 그린 화면을 테스트마다 걷는다. 자동 정리는 전역 `afterEach`가 있어야 도는데
// 이 저장소는 vitest의 전역을 켜지 않는다.
if (typeof document !== "undefined") {
  const { cleanup } = await import("@testing-library/react");
  afterEach(cleanup);
}
