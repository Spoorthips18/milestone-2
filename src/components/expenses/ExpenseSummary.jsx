import { formatCurrency } from "@/lib/formatters";
import { sumExpensePaise } from "@/lib/finance";

function SummaryCard({ label, expenses }) {
  const count = expenses.length;
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <dt className="text-sm font-medium text-slate-600">{label}</dt>
      <dd className="mt-1 break-words text-2xl font-bold text-slate-900">{formatCurrency(sumExpensePaise(expenses) / 100)}</dd>
      <dd className="mt-1 text-sm text-slate-600">{count} expense {count === 1 ? "record" : "records"}</dd>
    </div>
  );
}

export default function ExpenseSummary({ expenses, filtered }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      <SummaryCard label="Overall expenses" expenses={expenses} />
      {filtered && <SummaryCard label="Filtered expenses" expenses={filtered} />}
    </dl>
  );
}
