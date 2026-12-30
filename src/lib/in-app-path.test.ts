import { expect, test } from "vitest";

import { isInAppPath } from "./in-app-path";

test.each([
  { shape: "경로", value: "/my" },
  { shape: "질의가 붙은 경로", value: "/job_posting?page=2" },
  { shape: "여러 단계 경로", value: "/job_posting/jumpit/123" },
  { shape: "루트", value: "/" },
  { shape: "질의에 절대 주소", value: "/login?return=https://evil.test/" },
])("앱 안의 경로는 받는다[$shape]", ({ value }) => {
  // given — 요청이 들고 온 목적지 value
  // when
  const accepted = isInAppPath(value);
  // then
  expect(accepted).toBe(true);
});

// 역슬래시는 슬래시로, 탭 · 줄바꿈은 없는 것으로 — 브라우저는 그렇게 읽고 다른 호스트로 간다.
test.each([
  { shape: "절대 주소", value: "https://evil.test/x" },
  { shape: "슬래시 둘", value: "//evil.test/x" },
  { shape: "역슬래시", value: "/\\evil.test/x" },
  { shape: "역슬래시와 슬래시", value: "/\\/evil.test/x" },
  { shape: "탭", value: "/\t/evil.test/x" },
  { shape: "줄바꿈", value: "/\n/evil.test/x" },
  { shape: "캐리지 리턴", value: "/\r/evil.test/x" },
  { shape: "탭과 역슬래시", value: "/\t\\evil.test/x" },
  { shape: "호스트가 빈 값", value: "//" },
])("앱 밖을 가리키는 값은 받지 않는다[$shape]", ({ value }) => {
  // given — 요청이 들고 온 목적지 value
  // when
  const accepted = isInAppPath(value);
  // then
  expect(accepted).toBe(false);
});

test.each([
  { shape: "null", value: null },
  { shape: "undefined", value: undefined },
  { shape: "배열", value: ["/my"] },
  { shape: "파일", value: new File(["/my"], "next") },
])("값이 없거나 문자열이 아니면 받지 않는다[$shape]", ({ value }) => {
  // given — 요청이 들고 온 목적지 value
  // when
  const accepted = isInAppPath(value);
  // then
  expect(accepted).toBe(false);
});

test.each([
  { shape: "빈 문자열", value: "" },
  { shape: "상대 경로", value: "my" },
])("슬래시로 시작하지 않는 값은 받지 않는다[$shape]", ({ value }) => {
  // given — 요청이 들고 온 목적지 value
  // when
  const accepted = isInAppPath(value);
  // then
  expect(accepted).toBe(false);
});
