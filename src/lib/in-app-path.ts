// 브라우저는 역슬래시를 슬래시로 읽고 탭 · 줄바꿈을 지운다 — 첫 슬래시 뒤에
// 그것들을 걷어 내고 슬래시가 또 오면 다른 호스트로 간다.
const SINGLE_LEADING_SLASH = /^\/(?![\t\n\r]*[/\\])/;

export function isInAppPath(value: unknown): value is string {
  return typeof value === "string" && SINGLE_LEADING_SLASH.test(value);
}
