import { formatCurrency } from "@/lib/formatters";
import { budgetUtilization, remainingBudget, totalExpenses } from "@/lib/analytics";

export default function ProjectSummary({ budget, expenses }) {
  const spent = totalExpenses(expenses);
  const remaining = remainingBudget(budget, spent);
  const utilization = budgetUtilization(budget, spent);
  const metrics = [
    { label: "Total budget", value: formatCurrency(budget) },
    { label: "Total expenses", value: formatCurrency(spent) },
    { label: "Remaining budget", value: formatCurrency(remaining), warning: remaining < 0 },
    { label: "Budget utilization", value: utilization === null ? "—" : `${utilization.toFixed(1)}%` },
  ];

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-slate-900">Project finances</h2>
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, warning }) => (
          <div key={label} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <dt className="text-sm text-slate-600">{label}</dt>
            <dd className={`mt-1 break-words text-xl font-semibold ${warning ? "text-red-700" : "text-slate-900"}`}>{value}</dd>
          </div>
        ))}
      </dl>
      {remaining < 0 && <p className="text-sm font-medium text-red-700">Recorded expenses exceed the project budget.</p>}
      {utilization === null && <p className="text-sm text-slate-600">Budget utilization needs a budget greater than zero.</p>}
    </section>
  );
}
