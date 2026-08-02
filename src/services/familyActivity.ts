import type { Api } from "grammy";
import { prisma } from "../db/prisma.js";
import { formatCurrency } from "../utils/formatting.js";

interface Actor {
  id: string;
  firstName: string;
  familyId: string | null;
  currency: string;
}

export type FamilyActivity =
  | { action: "added" | "updated" | "deleted" | "restored"; type: string; amount: number; category: string; description?: string | null }
  | { action: "imported"; count: number; income: number; expenses: number }
  | { action: "joined" };

export function buildFamilyActivityMessage(actor: Actor, activity: FamilyActivity, ru: boolean): string {
  if (activity.action === "joined") {
    return ru
      ? `👨‍👩‍👧‍👦 ${actor.firstName} присоединился(-ась) к семейному бюджету.`
      : `👨‍👩‍👧‍👦 ${actor.firstName} joined the family budget.`;
  }
  if (activity.action === "imported") {
    return ru
      ? `👨‍👩‍👧‍👦 ${actor.firstName} импортировал(а) ${activity.count} записей: доходы ${formatCurrency(activity.income, actor.currency)}, расходы ${formatCurrency(activity.expenses, actor.currency)}.`
      : `👨‍👩‍👧‍👦 ${actor.firstName} imported ${activity.count} records: income ${formatCurrency(activity.income, actor.currency)}, expenses ${formatCurrency(activity.expenses, actor.currency)}.`;
  }

  const action = ru
    ? { added: "добавил(а)", updated: "изменил(а)", deleted: "удалил(а)", restored: "восстановил(а)" }[activity.action]
    : { added: "added", updated: "updated", deleted: "deleted", restored: "restored" }[activity.action];
  const sign = activity.type === "income" ? "+" : "−";
  const details = activity.description ? ` · ${activity.description}` : "";
  return `👨‍👩‍👧‍👦 ${actor.firstName} ${action}: ${sign}${formatCurrency(activity.amount, actor.currency)} — ${activity.category}${details}`;
}

/** Notify only the other authenticated members of the same family. Delivery failures never block recording. */
export async function notifyFamilyActivity(api: Api, actor: Actor, activity: FamilyActivity): Promise<void> {
  if (!actor.familyId) return;
  try {
    const recipients = await prisma.user.findMany({
      where: { familyId: actor.familyId, id: { not: actor.id } },
      select: { telegramId: true, language: true },
    });

    await Promise.allSettled(recipients.map((recipient) =>
      api.sendMessage(
        Number(recipient.telegramId),
        buildFamilyActivityMessage(actor, activity, recipient.language !== "en"),
      )
    ));
  } catch (error) {
    console.error("Family activity notification failed:", error);
  }
}
