import { appOrigin } from "./config";

/**
 * 이 요청이 앱 자신의 화면에서 왔는가 — `Origin` 헤더를 앱의 공개 주소와 비교한다.
 *
 * `request.url`과 비교하지 않는다 — 배포된 서버에서 그것은 공개 주소가 아니라 서버 자신의 주소다.
 * 헤더가 없는 요청은 받는다.
 */
export function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin === null || origin === appOrigin();
}
