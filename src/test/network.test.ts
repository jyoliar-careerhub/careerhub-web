import { get } from "node:http";

import { afterAll, beforeAll, expect, test } from "vitest";

import { COMPOSER_ORIGIN, httpMock } from "./http";
import { startLocalServer, type LocalServer } from "./local-server";

let server: LocalServer;
beforeAll(async () => {
  server = await startLocalServer();
});
afterAll(() => server.close());

test("서버 환경이다", () => {
  expect(typeof document).toBe("undefined");
});

test("대역에 없는 주소로 보낸 fetch는 나가지 않고 실패한다", async () => {
  await expect(fetch(server.url)).rejects.toMatchObject({
    cause: { code: "UND_MOCK_ERR_MOCK_NOT_MATCHED" },
  });
  expect(server.hits()).toBe(0);
});

test("fetch를 거치지 않는 요청도 나가지 않고 실패한다", async () => {
  const request = new Promise((resolve, reject) => {
    get(server.url, resolve).on("error", reject);
  });
  await expect(request).rejects.toThrow("네트워크로 나가지 않는다");
  expect(server.hits()).toBe(0);
});

// 아래 셋은 순서가 뜻이다 — 앞 테스트의 대역은 사라지고, 같은 주소에 새로 건 것은 보여야 한다.
test("대역에 건 응답을 받는다", async () => {
  httpMock(COMPOSER_ORIGIN).intercept({ path: "/ping" }).reply(200, "앞").persist();
  expect(await (await fetch(`${COMPOSER_ORIGIN}/ping`)).text()).toBe("앞");
});

test("앞 테스트가 건 응답은 남아 있지 않다", async () => {
  await expect(fetch(`${COMPOSER_ORIGIN}/ping`)).rejects.toMatchObject({
    cause: { code: "UND_MOCK_ERR_MOCK_NOT_MATCHED" },
  });
});

test("같은 주소에 다시 건 응답을 받는다", async () => {
  httpMock(COMPOSER_ORIGIN).intercept({ path: "/ping" }).reply(200, "뒤");
  expect(await (await fetch(`${COMPOSER_ORIGIN}/ping`)).text()).toBe("뒤");
});
