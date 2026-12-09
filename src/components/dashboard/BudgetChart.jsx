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
import { toPaise } from "@/lib/finance";

const axisCurrency = new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", notation: "compact", maximumFractionDigits: 1,
});

export default function BudgetChart({
  projects = [],
  spendingByProject,
}) {
  const labels = new Map(projects.map(({ id, name }) => [id, name]));
  const chartData = projects.map((project) => ({
    id: project.id,
    budget: toPaise(project.budget) / 100,
    actual: spendingByProject.get(project.id) ?? 0,
  }));
  const hasValues = chartData.some(({ budget, actual }) => budget > 0 || actual > 0);

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-800">
        Budget vs Actual Expenses
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Compare planned budgets with recorded spending.
      </p>

      {!hasValues ? (
        <div className="flex h-80 items-center justify-center text-sm text-slate-500">
          {chartData.length ? "No budgets or expenses recorded." : "No project data available."}
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <div className="h-80 w-full" style={{ minWidth: 115 * chartData.length }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 5, left: 5, bottom: 45 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="id"
                  tickFormatter={(id) => {
                    const label = labels.get(id) ?? "";
                    return label.length > 17 ? `${label.slice(0, 16)}…` : label;
                  }}
                  tick={{ fontSize: 11 }}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={55}
                />
                <YAxis width={65} tick={{ fontSize: 11 }} tickFormatter={(value) => axisCurrency.format(value)} />
                <Tooltip labelFormatter={(id) => labels.get(id) ?? ""} formatter={formatCurrency} />
                <Legend />
                <Bar dataKey="budget" name="Budget" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name="Actual Expenses" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
}
