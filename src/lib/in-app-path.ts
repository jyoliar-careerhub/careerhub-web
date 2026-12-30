/** 해석의 기준으로만 쓰는 가짜 오리진 — 여기로 요청이 나가지 않는다. */
const BASE_ORIGIN = "http://in-app.invalid";

/**
 * 요청이 들고 온 목적지가 이 앱 안의 경로인가 — 오픈 리다이렉트 방어.
 *
 * 브라우저는 역슬래시를 슬래시로 읽고 탭 · 줄바꿈을 지운다(`/\host`는 `//host`가 된다).
 * 그 규칙을 여기 옮겨 적지 않고, 같은 표준을 따르는 `URL`로 해석한 결과를 본다.
 */
export function isInAppPath(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.startsWith("/") &&
    URL.canParse(value, BASE_ORIGIN) &&
    new URL(value, BASE_ORIGIN).origin === BASE_ORIGIN
  );
}
