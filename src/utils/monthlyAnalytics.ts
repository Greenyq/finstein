interface DatedTransaction {
  type: string;
  amount: number;
  date: Date;
}

export interface MonthlySummary {
  month: string;
  income: number;
  expenses: number;
  balance: number;
  transactionCount: number;
}

/** Deterministic monthly totals. AI receives these totals instead of guessing from a flat list. */
export function summarizeTransactionsByMonth(transactions: DatedTransaction[]): MonthlySummary[] {
  const months = new Map<string, MonthlySummary>();

  for (const transaction of transactions) {
    if (!(transaction.date instanceof Date) || Number.isNaN(transaction.date.getTime())) continue;
    const month = `${transaction.date.getUTCFullYear()}-${String(transaction.date.getUTCMonth() + 1).padStart(2, "0")}`;
    const summary = months.get(month) ?? {
      month,
      income: 0,
      expenses: 0,
      balance: 0,
      transactionCount: 0,
    };

    if (transaction.type === "income") summary.income += transaction.amount;
    if (transaction.type === "expense") summary.expenses += transaction.amount;
    summary.transactionCount++;
    summary.balance = summary.income - summary.expenses;
    months.set(month, summary);
  }

  return [...months.values()].sort((a, b) => a.month.localeCompare(b.month));
}
