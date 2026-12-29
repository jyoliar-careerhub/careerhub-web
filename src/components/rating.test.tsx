import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { Rating } from "./rating";

test("점수를 10으로 나눠 보이고, 리뷰 수가 없으면 건수를 그리지 않는다", () => {
  render(<Rating score={45} />);

  expect(screen.getByText("4.5")).toBeDefined();
  expect(screen.queryByText(/개 리뷰/)).toBeNull();
});
