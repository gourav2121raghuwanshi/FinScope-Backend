import { formatMonthKey } from "../lib/date.js";

export class DashboardService {
  constructor(recordRepository) {
    this.recordRepository = recordRepository;
  }

  async getSummary() {
    const records = await this.recordRepository.findAll();
    const incomeRecords = records.filter((record) => record.type === "income");
    const expenseRecords = records.filter((record) => record.type === "expense");

    const totalIncome = incomeRecords.reduce((sum, record) => sum + record.amount, 0);
    const totalExpenses = expenseRecords.reduce((sum, record) => sum + record.amount, 0);

    const categoryWiseTotals = records.reduce((accumulator, record) => {
      const current = accumulator[record.category] ?? { income: 0, expense: 0 };
      current[record.type] += record.amount;
      accumulator[record.category] = current;
      return accumulator;
    }, {});

    const monthlyTrendsMap = records.reduce((accumulator, record) => {
      const key = formatMonthKey(record.date);
      const current = accumulator[key] ?? { month: key, income: 0, expense: 0, net: 0 };
      current[record.type] += record.amount;
      current.net = current.income - current.expense;
      accumulator[key] = current;
      return accumulator;
    }, {});

    const monthlyTrends = Object.values(monthlyTrendsMap).sort((left, right) =>
      left.month.localeCompare(right.month)
    );

    const recentActivity = [...records]
      .sort((left, right) => new Date(right.updatedAt) - new Date(left.updatedAt))
      .slice(0, 5);

    return {
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
      recordCount: records.length,
      categoryWiseTotals,
      monthlyTrends,
      recentActivity,
    };
  }
}
