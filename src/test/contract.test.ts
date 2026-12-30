import { expect, test } from "vitest";

import { api, authLedgerApi } from "@/lib/api/client";

import { mockAuthLedger, mockComposer } from "./contract";

test("쿼리가 같은 요청이 응답을 받는다", async () => {
  const query = { keyword: "원프레딕트 +/=" };
  const responseBody = { companies: [{ defaultName: "원프레딕트(onepredict)" }] };
  mockComposer("get", "/companies", { query }, 200, responseBody);

  const { data } = await api.GET("/companies", { params: { query } });
  expect(data).toEqual(responseBody);
});

test("쿼리가 다르면 받지 못한다", async () => {
  mockComposer("get", "/companies", { query: { keyword: "카카오" } }, 200, {});

  await expect(
    api.GET("/companies", { params: { query: { keyword: "네이버" } } }),
  ).rejects.toThrow("fetch failed");
});

test("경로 변수를 채운 주소로 건다", async () => {
  const path = { site: "wanted", postingId: "가/1" };
  mockComposer("get", "/job_postings/{site}/{postingId}", { path }, 404, { message: "없다" });

  const { error, response } = await api.GET("/job_postings/{site}/{postingId}", {
    params: { path },
  });
  expect(response.status).toBe(404);
  expect(error).toEqual({ message: "없다" });
});

test("null 본문은 빈 본문이 아니라 null로 온다", async () => {
  mockComposer("get", "/my/scrap-job/untagged", {}, 200, null);

  const { data } = await api.GET("/my/scrap-job/untagged");
  expect(data).toBeNull();
});

test("본문이 없는 응답을 건다", async () => {
  mockAuthLedger("delete", "/auth/withdrawal", {}, 200, undefined);

  const { error, response } = await authLedgerApi.DELETE("/auth/withdrawal");
  expect(response.status).toBe(200);
  expect(error).toBeUndefined();
});

/**
 * 계약에 없는 것은 타입 검사가 거부한다. 부르지 않는다 — `@ts-expect-error`는 오류가 **나지 않으면**
 * `npm run check`를 실패시키므로, 선언해 두는 것만으로 검사가 된다.
 */
export function rejectedByContract(): void {
  // @ts-expect-error 계약에 없는 경로
  mockComposer("get", "/categoriez", {}, 200, {});
  // @ts-expect-error 그 경로에 없는 메서드
  mockComposer("post", "/categories", {}, 200, {});
  // @ts-expect-error 계약에 없는 상태 코드
  mockComposer("get", "/categories", {}, 299, {});
  // @ts-expect-error 본문에 없는 필드
  mockComposer("get", "/categories", {}, 200, { items: [] });
  // @ts-expect-error 본문 필드의 타입이 다르다
  mockComposer("get", "/categories", {}, 200, { categoriesBySite: [{ site: 1 }] });
  // @ts-expect-error 계약이 요구하는 쿼리가 빠졌다
  mockComposer("get", "/companies", {}, 200, {});
  // @ts-expect-error 본문이 없는 응답에 본문을 걸었다
  mockAuthLedger("delete", "/auth/withdrawal", {}, 200, {});
}
