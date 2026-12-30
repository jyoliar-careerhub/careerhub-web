import { Socket } from "node:net";

import { MockAgent, setGlobalDispatcher, type Interceptable } from "undici";

/**
 * HTTP 대역 — 테스트가 프로세스 밖으로 나가지 않는다는 것을 구조로 만든다 (ops-workflow#189).
 *
 * 세우고 걷는 것은 `./setup.ts`가 한다. 계약에 있는 응답은 `./contract.ts`로 걸고,
 * 계약 밖의 것만 `httpMock`으로 직접 건다.
 */

/**
 * 테스트에서 백엔드가 사는 주소 — `./setup.ts`가 env에 고정한다.
 * `.test`는 예약된 TLD라(RFC 6761) 실제 호스트로 풀릴 일이 없다.
 */
export const COMPOSER_ORIGIN = "http://composer.test";
export const AUTH_SERVICE_ORIGIN = "http://auth-service.test";

let agent: MockAgent;

/** 그 주소로 가는 요청에 응답을 건다 — `httpMock(COMPOSER_ORIGIN).intercept({ path: "/skills" }).reply(200, …)`. */
export function httpMock(origin: string): Interceptable {
  return agent.get(origin);
}

/**
 * 아무 응답도 걸리지 않은 대역을 세운다. 걸어 두지 않은 `fetch`는 무엇이 안 맞았는지를 말하며 실패한다.
 *
 * 테스트 사이의 정리도 이것이다 — undici의 `cleanMocks()`는 쓰지 않는다. Node 24의 `fetch`가 타는
 * 내부 사본을 비우지 못해, 앞 테스트의 응답이 남고 새로 건 응답은 보이지 않는다(undici 8.14.1 실측).
 */
export function installHttpMock(): void {
  agent = new MockAgent();
  agent.disableNetConnect();
  setGlobalDispatcher(agent);
}

/**
 * 대역은 전역 dispatcher를 쓰는 요청만 본다 — `node:http`와 jsdom의 `XMLHttpRequest`는 그것을
 * 거치지 않아 실제로 나간다(실측). 그래서 소켓을 여는 자리에서 나머지를 막는다.
 */
export function blockSockets(): void {
  Socket.prototype.connect = function (this: Socket): Socket {
    return this.destroy(
      new Error("테스트는 네트워크로 나가지 않는다 — 소켓 연결을 막았다 (src/test/http.ts)"),
    );
  };
}
