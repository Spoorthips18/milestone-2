"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { formatCurrency } from "@/lib/formatters";

export default function BudgetChart({
  projects = [],
  expenses = [],
}) {
  const chartData = projects.map((project) => {
    const actualExpenses = expenses
      .filter(
        (expense) => expense.project_id === project.id
      )
      .reduce(
        (total, expense) =>
          total + Number(expense.amount),
        0
      );

    return {
      name: project.name,
      budget: Number(project.budget),
      actual: actualExpenses,
    };
  });

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-800">
        Budget vs Actual Expenses
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Compare planned budgets with recorded spending.
      </p>

      {chartData.length === 0 ? (
        <div className="flex h-80 items-center justify-center text-sm text-slate-500">
          No project data available.
        </div>
      ) : (
        <div className="mt-6 h-80 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{
                top: 10,
                right: 5,
                left: 5,
                bottom: 45,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="name"
                tick={{ fontSize: 11 }}
                interval={0}
                angle={-20}
                textAnchor="end"
                height={55}
              />

              <YAxis
                width={65}
                tick={{ fontSize: 11 }}
                tickFormatter={(value) =>
                  `₹${(value / 100000).toFixed(1)}L`
                }
              />

              <Tooltip
                formatter={(value) =>
                  formatCurrency(value)
                }
              />

              <Legend />

              <Bar
                dataKey="budget"
                name="Budget"
                fill="#059669"
                radius={[4, 4, 0, 0]}
              />

              <Bar
                dataKey="actual"
                name="Actual Expenses"
                fill="#94a3b8"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}