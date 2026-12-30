import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { isAllowedOrigin } from "./request-origin";

/** 배포된 서버에서 Next가 `request.url`에 싣는 주소 — 공개 주소가 아니라 서버 자신의 것이다. */
const SERVER_URL = "https://0.0.0.0:3000/auth/logout";

beforeEach(() => {
  vi.stubEnv("APP_ORIGIN", "https://careerhub.test");
  vi.stubEnv("AUTH_APP_ORIGIN", undefined);
});
afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  { shape: "서버 주소", url: SERVER_URL },
  { shape: "스킴도 다른 서버 주소", url: "http://0.0.0.0:3000/auth/logout" },
  { shape: "공개 주소", url: "https://careerhub.test/auth/logout" },
])("앱의 공개 주소에서 온 요청은 받는다[$shape]", ({ url }) => {
  // given — 앱의 화면이 보낸 요청이 url에 닿았다
  const request = new Request(url, {
    method: "POST",
    headers: { Origin: "https://careerhub.test" },
  });
  // when
  const allowed = isAllowedOrigin(request);
  // then
  expect(allowed).toBe(true);
});

test("Origin 헤더가 없는 요청은 받는다", () => {
  // given — Origin 헤더가 없는 요청
  const request = new Request(SERVER_URL, { method: "POST" });
  // when
  const allowed = isAllowedOrigin(request);
  // then
  expect(allowed).toBe(true);
});

test.each([
  { shape: "다른 호스트", origin: "https://evil.test" },
  { shape: "스킴", origin: "http://careerhub.test" },
  { shape: "포트", origin: "https://careerhub.test:8443" },
  { shape: "앱 주소로 시작하는 호스트", origin: "https://careerhub.test.evil.test" },
  { shape: "서버 자신의 주소", origin: "https://0.0.0.0:3000" },
  { shape: "숨긴 오리진", origin: "null" },
])("다른 오리진에서 온 요청은 받지 않는다[$shape]", ({ origin }) => {
  // given — 공개 주소가 아닌 Origin을 실은 요청
  const request = new Request(SERVER_URL, { method: "POST", headers: { Origin: origin } });
  // when
  const allowed = isAllowedOrigin(request);
  // then
  expect(allowed).toBe(false);
});
