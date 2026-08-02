import { describe, expect, it, vi } from "vitest";

vi.mock("../db/prisma.js", () => ({ prisma: {} }));
import { buildFamilyActivityMessage } from "../services/familyActivity.js";

describe("family activity", () => {
  const actor = { id: "u1", firstName: "Вероника", familyId: "f1", currency: "CAD" };

  it("shows who entered a transaction", () => {
    const message = buildFamilyActivityMessage(actor, {
      action: "added", type: "expense", amount: 42, category: "Groceries", description: "Costco",
    }, true);
    expect(message).toContain("Вероника добавил(а)");
    expect(message).toContain("−$42.00");
    expect(message).toContain("Groceries · Costco");
  });
});
