import { defineConfig } from "vitest/config";

/**
 * 루프 층 — 네트워크 없이 도는 테스트 (ops-workflow#189). 규약은 `.claude/rules/tests.md`.
 *
 * 환경은 확장자가 정한다: `.test.ts`는 서버(Node), `.test.tsx`는 컴포넌트(jsdom).
 * e2e(`e2e/`)는 운영을 겨누는 Playwright의 것이라 여기 들어오지 않는다.
 */
export default defineConfig({
  // `@/*` 별칭의 원천은 tsconfig 하나다.
  resolve: { tsconfigPaths: true },
  test: {
    setupFiles: ["./src/test/setup.ts"],
    projects: [
      {
        extends: true,
        test: { name: "server", environment: "node", include: ["src/**/*.test.ts"] },
      },
      {
        extends: true,
        test: { name: "component", environment: "jsdom", include: ["src/**/*.test.tsx"] },
      },
    ],
  },
});
