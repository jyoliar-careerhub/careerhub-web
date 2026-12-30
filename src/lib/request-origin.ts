/** 요청이 이 앱의 오리진에서 왔는가 — `Origin` 헤더가 없으면 받는다. */
export function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin === null || origin === new URL(request.url).origin;
}
