"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { formatCurrency } from "@/lib/formatters";

const COLORS = [
  "#059669",
  "#2563eb",
  "#f59e0b",
  "#8b5cf6",
  "#ef4444",
  "#64748b",
];

export default function ExpenseChart({ expenses = [] }) {
  const categoryTotals = expenses.reduce(
    (totals, expense) => {
      const category = expense.category || "Other";

      totals[category] =
        (totals[category] || 0) +
        Number(expense.amount);

      return totals;
    },
    {}
  );

  const chartData = Object.entries(categoryTotals)
    .map(([name, value]) => ({
      name,
      value,
    }))
    .filter((item) => item.value > 0);

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-800">
        Expense Breakdown
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Spending grouped by expense category.
      </p>

      {chartData.length === 0 ? (
        <div className="flex h-80 items-center justify-center text-sm text-slate-500">
          No expense data available.
        </div>
      ) : (
        <div className="mt-6 h-80 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                innerRadius="42%"
                outerRadius="70%"
                paddingAngle={3}
              >
                {chartData.map((item, index) => (
                  <Cell
                    key={item.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value) =>
                  formatCurrency(value)
                }
              />

              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}