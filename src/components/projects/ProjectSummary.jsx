import { formatCurrency } from "@/lib/formatters";

function toPaise(amount) {
  const value = Number(amount);
  return Number.isFinite(value) ? Math.round(value * 100) : 0;
}

export function getProjectFinances(budget, expenses) {
  const budgetPaise = toPaise(budget);
  const spentPaise = expenses.reduce((total, expense) => total + toPaise(expense.amount), 0);

  return {
    budget: budgetPaise / 100,
    expenses: spentPaise / 100,
    remaining: (budgetPaise - spentPaise) / 100,
    utilization: budgetPaise > 0 ? (spentPaise / budgetPaise) * 100 : null,
  };
}

export default function ProjectSummary({ budget, expenses }) {
  const totals = getProjectFinances(budget, expenses);
  const metrics = [
    { label: "Total budget", value: formatCurrency(totals.budget) },
    { label: "Total expenses", value: formatCurrency(totals.expenses) },
    { label: "Remaining budget", value: formatCurrency(totals.remaining), warning: totals.remaining < 0 },
    { label: "Budget utilization", value: totals.utilization === null ? "—" : `${totals.utilization.toFixed(1)}%` },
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
      {totals.remaining < 0 && <p className="text-sm font-medium text-red-700">Recorded expenses exceed the project budget.</p>}
      {totals.utilization === null && <p className="text-sm text-slate-600">Budget utilization needs a budget greater than zero.</p>}
    </section>
  );
}
