import { expect, test } from "vitest";

import { COMPOSER_ORIGIN, httpMock } from "@/test/http";

import { listJobCategoryGroups } from "./conditions";

import type { components } from "./schema";

test("직군은 응답의 순서와 무관하게 이름순으로 선다", async () => {
  const body: components["schemas"]["CategoriesResponse"] = {
    categoriesBySite: [
      { site: "wanted", categories: ["서버 개발자", "데이터 엔지니어"] },
      { site: "jumpit" },
    ],
  };
  httpMock(COMPOSER_ORIGIN).intercept({ path: "/categories" }).reply(200, body);

  expect(await listJobCategoryGroups()).toEqual([
    { site: "jumpit", categories: [] },
    { site: "wanted", categories: ["데이터 엔지니어", "서버 개발자"] },
  ]);
});
