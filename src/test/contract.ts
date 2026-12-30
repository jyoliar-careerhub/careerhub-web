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
type ResponseBodyOf<Response> = Response extends { content: infer Content }
  ? Content[keyof Content]
  : undefined;

/** 요청의 경로 변수와 쿼리. 계약이 요구하는 것이 있으면 `{}`로 비워 둘 수 없다. */
type RequestParametersOf<Operation> = Operation extends { parameters: infer P }
  ? Pick<P, keyof P & ("path" | "query")>
  : never;

/** 위의 것을 런타임에 다루는 모양 — 제네릭 안에서는 구체 타입을 알 수 없다. */
interface RequestParameterValues {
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
    requestParameters: RequestParametersOf<Paths[Path][M]>,
    status: Status,
    responseBody: ResponseBodyOf<ResponsesOf<Paths[Path][M]>[Status]>,
  ): MockScope {
    const { path: pathValues, query } = requestParameters as RequestParameterValues;
    const interceptor = httpMock(origin).intercept({
      method: method.toUpperCase(),
      path: fillPath(path, pathValues),
      query,
    });
    return responseBody === undefined
      ? interceptor.reply(status, "", { headers: { "content-length": "0" } })
      : interceptor.reply(status, JSON.stringify(responseBody), {
          headers: { "content-type": "application/json" },
        });
  };
}

/**
 * api-composer의 응답을 건다. 인자는 요청(메서드 · 경로 · 파라미터) 다음에 응답(상태 코드 · 본문)이다 —
 * `mockComposer("get", "/companies", { query: { keyword } }, 200, { … })`. 파라미터가 없으면 `{}`.
 */
export const mockComposer = contractMock<ComposerPaths>(COMPOSER_ORIGIN);

/** auth-service(인가 원장)의 응답을 건다. */
export const mockAuthLedger = contractMock<AuthLedgerPaths>(AUTH_SERVICE_ORIGIN);
