import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  formatCurrency,
  formatDate,
} from "@/lib/formatters";

export default function RecentExpenses({
  expenses = [],
  projects = [],
}) {
  const recentExpenses = [...expenses]
    .sort(
      (a, b) =>
        new Date(b.expense_date) -
        new Date(a.expense_date)
    )
    .slice(0, 5);

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Recent Expenses
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Latest recorded project spending.
          </p>
        </div>

        <Link
          href="/expenses"
          className="flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-700"
        >
          View all
          <ArrowRight size={16} />
        </Link>
      </div>

      {recentExpenses.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500">
          No expenses recorded.
        </p>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">
                  Project
                </th>
                <th className="px-4 py-3 font-medium">
                  Category
                </th>
                <th className="px-4 py-3 font-medium">
                  Date
                </th>
                <th className="px-4 py-3 text-right font-medium">
                  Amount
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {recentExpenses.map((expense) => {
                const project = projects.find(
                  (item) =>
                    item.id === expense.project_id
                );

                return (
                  <tr
                    key={expense.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-4 py-4 font-medium text-slate-800">
                      {project?.name || "Unknown project"}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {expense.category}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                      {formatDate(expense.expense_date)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-slate-800">
                      {formatCurrency(expense.amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}