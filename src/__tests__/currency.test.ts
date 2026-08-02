import { describe, expect, it } from "vitest";
import { enforceCurrency } from "../utils/currency.js";

describe("currency guard", () => {
  it("never leaves rubles in a CAD message", () => {
    expect(enforceCurrency("Потрачено ₽250 и 40 рублей (RUB)", "CAD"))
      .toBe("Потрачено $250 и 40 CAD (CAD)");
  });

  it("preserves ordinary dollar text", () => {
    expect(enforceCurrency("Баланс: $500 CAD", "CAD")).toBe("Баланс: $500 CAD");
  });
});
