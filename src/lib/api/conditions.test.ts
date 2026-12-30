import { expect, test } from "vitest";

import { mockComposer } from "@/test/contract";

import { listJobCategoryGroups } from "./conditions";

test("직군은 응답의 순서와 무관하게 이름순으로 선다", async () => {
  mockComposer("get", "/categories", {}, 200, {
    categoriesBySite: [
      { site: "wanted", categories: ["서버 개발자", "데이터 엔지니어"] },
      { site: "jumpit" },
    ],
  });

  expect(await listJobCategoryGroups()).toEqual([
    { site: "jumpit", categories: [] },
    { site: "wanted", categories: ["데이터 엔지니어", "서버 개발자"] },
  ]);
});
