import Button from "@/components/shared/Button";
import { EXPENSE_CATEGORIES } from "@/lib/api/validators";

export const EMPTY_EXPENSE_FILTERS = { search: "", projectId: "", category: "", from: "", to: "" };

export function filterExpenses(expenses, { projectId, category, from, to, search }, projectNames) {
  const term = search.trim().toLowerCase();
  return expenses.filter((expense) => (
    (!projectId || expense.project_id === projectId) &&
    (!category || expense.category === category) &&
    (!from || expense.expense_date >= from) &&
    (!to || expense.expense_date <= to) &&
    (!term || (expense.description ?? "").toLowerCase().includes(term) ||
      (projectNames.get(expense.project_id) ?? "").toLowerCase().includes(term))
  ));
}

const fieldClass = "mt-1 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-emerald-600";

export default function ExpenseFilters({ filters, projects, onChange, onClear, invalidRange }) {
  function change(event) {
    const { name, value } = event.target;
    onChange({ ...filters, [name]: value });
  }

  return (
    <section aria-label="Expense filters" className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <label className="min-w-0 text-sm font-medium text-slate-700">
          Search expenses
          <input type="search" name="search" value={filters.search} onChange={change} placeholder="Description or project name" className={fieldClass} />
        </label>
        <label className="min-w-0 text-sm font-medium text-slate-700">
          Project
          <select name="projectId" value={filters.projectId} onChange={change} className={fieldClass}>
            <option value="">All projects</option>
            {projects.map(({ id, name, location }) => <option key={id} value={id}>{name} · {location}</option>)}
          </select>
        </label>
        <label className="min-w-0 text-sm font-medium text-slate-700">
          Category
          <select name="category" value={filters.category} onChange={change} className={fieldClass}>
            <option value="">All categories</option>
            {EXPENSE_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label className="min-w-0 text-sm font-medium text-slate-700">
          From date
          <input type="date" name="from" value={filters.from} onChange={change} aria-invalid={invalidRange} className={fieldClass} />
        </label>
        <label className="min-w-0 text-sm font-medium text-slate-700">
          To date
          <input type="date" name="to" value={filters.to} onChange={change} aria-invalid={invalidRange} className={fieldClass} />
        </label>
        <div className="self-end">
          <Button variant="secondary" onClick={onClear} disabled={!Object.values(filters).some(Boolean)}>Clear Filters</Button>
        </div>
      </div>
      {invalidRange && <p role="alert" className="text-sm text-red-700">The to date must be on or after the from date.</p>}
    </section>
  );
}
