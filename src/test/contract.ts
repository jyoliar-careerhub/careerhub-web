import type { MockScope } from "undici/types/mock-interceptor";

import type { paths as AuthLedgerPaths } from "@/lib/api/auth-ledger-schema";
import type { paths as ComposerPaths } from "@/lib/api/schema";

import { AUTH_SERVICE_ORIGIN, COMPOSER_ORIGIN, httpMock } from "./http";

/**
 * 계약 타입으로 묶인 HTTP 대역 (ops-workflow#189).
 *
 * 경로 · 메서드 · 상태 코드를 적으면 본문과 파라미터의 타입이 생성물에서 따라온다 — 계약에 없는
 * 응답은 걸 수 없고, 계약이 바뀌면 낡은 Given을 타입 검사가 잡는다. 잡는 것은 `npm run check`다:
 * vitest는 타입을 지우고 돌리므로 `npm test`만으로는 드러나지 않는다.
 */

type Method = "get" | "put" | "post" | "delete" | "patch";

/** 계약이 그 경로에 선언한 메서드. 생성물은 없는 메서드를 `put?: never`로 적는다. */
type MethodOf<PathItem> = {
  [M in Method & keyof PathItem]: [NonNullable<PathItem[M]>] extends [never] ? never : M;
}[Method & keyof PathItem];

type ResponsesOf<Operation> = Operation extends { responses: infer R } ? R : never;

/** 본문이 없다고 선언된 응답(`content?: never`)은 `undefined`다. */
type BodyOf<Response> = Response extends { content: infer Content }
  ? Content[keyof Content]
  : undefined;

type ParametersOf<Operation> = Operation extends { parameters: infer P }
  ? Pick<P, keyof P & ("path" | "query")>
  : never;

/** 계약이 요구하는 파라미터가 있으면 생략할 수 없다. */
type ParametersArg<Operation> =
  Record<never, never> extends ParametersOf<Operation>
    ? [parameters?: ParametersOf<Operation>]
    : [parameters: ParametersOf<Operation>];

interface RequestParameters {
  path?: Record<string, string | number>;
  query?: Record<string, unknown>;
}

function fillPath(template: string, values: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
    const value = values[name];
    return value === undefined ? placeholder : encodeURIComponent(value);
  });
}

function contractMock<Paths>(origin: string) {
  return function mock<
    Path extends keyof Paths & string,
    M extends MethodOf<Paths[Path]>,
    Status extends keyof ResponsesOf<Paths[Path][M]> & number,
  >(
    method: M,
    path: Path,
    status: Status,
    body: BodyOf<ResponsesOf<Paths[Path][M]>[Status]>,
    ...[parameters]: ParametersArg<Paths[Path][M]>
  ): MockScope {
    const { path: pathValues, query } = (parameters ?? {}) as RequestParameters;
    const interceptor = httpMock(origin).intercept({
      method: method.toUpperCase(),
      path: fillPath(path, pathValues),
      query,
    });
    return body === undefined
      ? interceptor.reply(status, "", { headers: { "content-length": "0" } })
      : interceptor.reply(status, JSON.stringify(body), {
          headers: { "content-type": "application/json" },
        });
  };
}

/** api-composer의 응답을 건다 — `mockComposer("get", "/companies", 200, { … }, { query: { keyword } })`. */
export const mockComposer = contractMock<ComposerPaths>(COMPOSER_ORIGIN);

/** auth-service(인가 원장)의 응답을 건다. */
export const mockAuthLedger = contractMock<AuthLedgerPaths>(AUTH_SERVICE_ORIGIN);
