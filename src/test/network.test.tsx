import { afterAll, beforeAll, expect, test } from "vitest";

import { startLocalServer, type LocalServer } from "./local-server";

let server: LocalServer;
beforeAll(async () => {
  server = await startLocalServer();
});
afterAll(() => server.close());

test("컴포넌트 환경이다", () => {
  expect(typeof document).toBe("object");
});

test("대역에 없는 주소로 보낸 fetch는 나가지 않고 실패한다", async () => {
  await expect(fetch(server.url)).rejects.toMatchObject({
    cause: { code: "UND_MOCK_ERR_MOCK_NOT_MATCHED" },
  });
  expect(server.hits()).toBe(0);
});

test("XMLHttpRequest도 나가지 않고 실패한다", async () => {
  const outcome = await new Promise((resolve) => {
    const request = new XMLHttpRequest();
    request.onload = () => resolve("load");
    request.onerror = () => resolve("error");
    request.open("GET", server.url);
    request.send();
  });
  expect(outcome).toBe("error");
  expect(server.hits()).toBe(0);
});
