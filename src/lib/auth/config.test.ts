import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { appOrigin, issuerConfig, secureCookies } from "./config";

// 셸의 env에 흔들리지 않게 둘 다 없는 상태에서 시작한다.
beforeEach(() => {
  vi.stubEnv("APP_ORIGIN", undefined);
  vi.stubEnv("AUTH_APP_ORIGIN", undefined);
});
afterEach(() => {
  vi.unstubAllEnvs();
});

test("앱의 공개 주소는 APP_ORIGIN이다", () => {
  // given — 새 이름만 있다
  vi.stubEnv("APP_ORIGIN", "https://careerhub.test");
  // when
  const origin = appOrigin();
  // then
  expect(origin).toBe("https://careerhub.test");
});

test.each([
  { shape: "없음", value: undefined },
  { shape: "빈 값", value: "" },
])("APP_ORIGIN이 없으면 AUTH_APP_ORIGIN을 쓴다[$shape]", ({ value }) => {
  // given — 옛 이름에만 값이 있다
  vi.stubEnv("APP_ORIGIN", value);
  vi.stubEnv("AUTH_APP_ORIGIN", "https://legacy.careerhub.test");
  // when
  const origin = appOrigin();
  // then
  expect(origin).toBe("https://legacy.careerhub.test");
});

test("둘 다 있으면 APP_ORIGIN이 이긴다", () => {
  // given — 두 이름의 값이 다르다
  vi.stubEnv("APP_ORIGIN", "https://careerhub.test");
  vi.stubEnv("AUTH_APP_ORIGIN", "https://legacy.careerhub.test");
  // when
  const origin = appOrigin();
  // then
  expect(origin).toBe("https://careerhub.test");
});

test("공개 주소의 끝 슬래시는 뗀다", () => {
  // given — 값이 슬래시로 끝난다
  vi.stubEnv("APP_ORIGIN", "https://careerhub.test/");
  // when
  const origin = appOrigin();
  // then
  expect(origin).toBe("https://careerhub.test");
});

test.each([
  { shape: "없음", value: undefined },
  { shape: "빈 값", value: "" },
])("공개 주소 설정이 없으면 던진다[$shape]", ({ value }) => {
  // given — 두 이름 모두 값이 없다
  vi.stubEnv("APP_ORIGIN", value);
  vi.stubEnv("AUTH_APP_ORIGIN", value);
  // when
  const read = () => appOrigin();
  // then
  expect(read).toThrow("인증 설정 누락: APP_ORIGIN");
});

test("로그인의 돌아올 주소는 APP_ORIGIN에서 나온다", () => {
  // given — 새 이름만 있고, 발급자 설정은 갖춰져 있다
  vi.stubEnv("APP_ORIGIN", "https://careerhub.test");
  vi.stubEnv("ZITADEL_ISSUER", "https://id.test");
  vi.stubEnv("ZITADEL_CLIENT_ID", "client");
  vi.stubEnv("AUTH_CALLBACK_PATH", undefined);
  // when
  const config = issuerConfig();
  // then
  expect(config.redirectUri).toBe("https://careerhub.test/auth/callback");
  expect(config.postLogoutRedirectUri).toBe("https://careerhub.test/");
});

test.each([
  { shape: "https", origin: "https://careerhub.test", secure: true },
  { shape: "http", origin: "http://localhost:3000", secure: false },
])("Secure 쿠키 여부는 APP_ORIGIN의 스킴이 정한다[$shape]", ({ origin, secure }) => {
  // given — 새 이름만 있다
  vi.stubEnv("APP_ORIGIN", origin);
  // when
  const result = secureCookies();
  // then
  expect(result).toBe(secure);
});
