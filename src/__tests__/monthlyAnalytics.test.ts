import { describe, expect, it } from "vitest";
import { summarizeTransactionsByMonth } from "../utils/monthlyAnalytics.js";

describe("monthly analytics", () => {
  it("keeps every month and calculates the most expensive one correctly", () => {
    const result = summarizeTransactionsByMonth([
      { type: "expense", amount: 100, date: new Date("2026-03-05T12:00:00Z") },
      { type: "income", amount: 500, date: new Date("2026-03-10T12:00:00Z") },
      { type: "expense", amount: 250, date: new Date("2026-07-01T12:00:00Z") },
      { type: "expense", amount: 300, date: new Date("2026-08-01T12:00:00Z") },
      { type: "expense", amount: 50, date: new Date("2026-08-02T12:00:00Z") },
    ]);

    expect(result.map((m) => m.month)).toEqual(["2026-03", "2026-07", "2026-08"]);
    expect(result.find((m) => m.month === "2026-08")?.expenses).toBe(350);
    expect([...result].sort((a, b) => b.expenses - a.expenses)[0]?.month).toBe("2026-08");
  });
});
