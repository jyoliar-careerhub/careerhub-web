import { expect, test } from "vitest";

import { isAllowedOrigin } from "./request-origin";

const LOGOUT_URL = "https://careerhub.test/auth/logout";

test("이 앱의 오리진에서 온 요청은 받는다", () => {
  // given — 이 앱의 화면이 보낸 요청
  const request = new Request(LOGOUT_URL, {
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
  const request = new Request(LOGOUT_URL, { method: "POST" });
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
  { shape: "숨긴 오리진", origin: "null" },
])("다른 오리진에서 온 요청은 받지 않는다[$shape]", ({ origin }) => {
  // given — 다른 오리진의 화면이 보낸 요청
  const request = new Request(LOGOUT_URL, { method: "POST", headers: { Origin: origin } });
  // when
  const allowed = isAllowedOrigin(request);
  // then
  expect(allowed).toBe(false);
});
