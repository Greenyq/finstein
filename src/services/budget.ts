import { prisma } from "../db/prisma.js";
import { getMonthlyTransactions } from "./transaction.js";
import { findCategoryGroup } from "../utils/categories.js";
import { getMonthRange } from "../utils/formatting.js";

export interface MonthSummary {
  totalIncome: number;
  totalExpenses: number;
  totalFixed: number;
  totalNeeds: number;
  totalWants: number;
  totalSavings: number;
  balance: number;
  transactionCount: number;
  categoryBreakdown: Array<{ category: string; amount: number; group: string }>;
}

export async function getMonthSummary(userId: string | string[], date?: Date): Promise<MonthSummary> {
  const transactions = await getMonthlyTransactions(userId, date);

  let totalIncome = 0;
  let totalExpenses = 0;
  let totalFixed = 0;
  let totalNeeds = 0;
  let totalWants = 0;
  let totalSavings = 0;
  const categoryMap = new Map<string, number>();

  for (const t of transactions) {
    if (t.type === "income") {
      totalIncome += t.amount;
    } else {
      totalExpenses += t.amount;
      const group = findCategoryGroup(t.category);
      if (group === "fixed") totalFixed += t.amount;
      else if (group === "needs") totalNeeds += t.amount;
      else if (group === "wants") totalWants += t.amount;
      else if (group === "savings") totalSavings += t.amount;
      categoryMap.set(t.category, (categoryMap.get(t.category) ?? 0) + t.amount);
    }
  }

  const categoryBreakdown = Array.from(categoryMap.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      group: findCategoryGroup(category) ?? "other",
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalIncome,
    totalExpenses,
    totalFixed,
    totalNeeds,
    totalWants,
    totalSavings,
    balance: totalIncome - totalExpenses,
    transactionCount: transactions.length,
    categoryBreakdown,
  };
}

export async function getComparisonData(userId: string | string[], month = new Date()) {
  const currentMonth = await getMonthSummary(userId, month);
  const previousMonthDate = new Date(month.getFullYear(), month.getMonth() - 1, 1);
  const previousMonth = await getMonthSummary(userId, previousMonthDate);
  const lastMonthCategories = new Map(previousMonth.categoryBreakdown.map((c) => [c.category, c.amount]));

  const trends = currentMonth.categoryBreakdown.map((cat) => {
    const lastAmount = lastMonthCategories.get(cat.category) ?? 0;
    let trend: "up" | "down" | "stable" = "stable";
    if (cat.amount > lastAmount * 1.1) trend = "up";
    else if (cat.amount < lastAmount * 0.9) trend = "down";
    return { ...cat, trend, lastMonthAmount: lastAmount };
  });

  return {
    currentMonth,
    lastMonth: {
      totalIncome: previousMonth.totalIncome,
      totalExpenses: previousMonth.totalExpenses,
      balance: previousMonth.balance,
    },
    trends,
  };
}

export async function getPersonBreakdown(userIds: string[], date?: Date): Promise<Array<{ userId: string; firstName: string; totalExpenses: number }>> {
  const { start, end } = getMonthRange(date);

  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: { id: true, firstName: true },
  });

  const transactions = await prisma.transaction.findMany({
    where: {
      userId: { in: userIds },
      type: "expense",
      date: { gte: start, lte: end },
      deletedAt: null,
    },
    select: { userId: true, amount: true },
  });

  const totals = new Map<string, number>();
  for (const t of transactions) {
    totals.set(t.userId, (totals.get(t.userId) ?? 0) + t.amount);
  }

  return users.map((u) => ({
    userId: u.id,
    firstName: u.firstName,
    totalExpenses: totals.get(u.id) ?? 0,
  }));
}

export async function getFixedExpenses(userId: string | string[]) {
  const userIds = Array.isArray(userId) ? userId : [userId];
  return prisma.fixedExpense.findMany({
    where: { userId: { in: userIds }, isActive: true },
    orderBy: { amount: "desc" },
  });
}

export async function getFixedExpensesTotal(userId: string | string[]): Promise<number> {
  const expenses = await getFixedExpenses(userId);
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}
