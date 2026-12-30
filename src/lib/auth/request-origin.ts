import { appOrigin } from "./config";

export function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin === null || origin === appOrigin();
}
