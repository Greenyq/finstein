import { describe, expect, it } from "vitest";
import { looksLikeAllHistoryQuery } from "../utils/queryScope.js";

describe("all-history query guard", () => {
  it.each([
    "выбери самый дорогой месяц",
    "сделай аналитику по всем месяцам",
    "покажи всю историю",
    "most expensive month all time",
  ])("recognizes %s", (text) => {
    expect(looksLikeAllHistoryQuery(text)).toBe(true);
  });

  it("does not expand a current-month question", () => {
    expect(looksLikeAllHistoryQuery("сколько потратил в этом месяце")).toBe(false);
  });
});
