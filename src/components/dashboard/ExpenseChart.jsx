"use client";

import {
  PieChart,
  Pie,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { formatCurrency } from "@/lib/formatters";
import { expensesByCategory } from "@/lib/analytics";

const colors = new Map([
  ["Materials", "#059669"],
  ["Labour", "#2563eb"],
  ["Equipment", "#8b5cf6"],
  ["Transport", "#f59e0b"],
  ["Other", "#64748b"],
]);

export default function ExpenseChart({ expenses = [] }) {
  const chartData = Array.from(expensesByCategory(expenses), ([name, value]) => ({
    name, value, fill: colors.get(name) ?? colors.get("Other"),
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
              />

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
