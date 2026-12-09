import Button from "@/components/shared/Button";
import { PROJECT_STATUSES } from "@/lib/api/validators";

export default function ProjectFilters({ search, status, onSearch, onStatus, onClear }) {
  const fieldClass = "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-emerald-600";

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end">
      <label className="flex-1 text-sm font-medium text-slate-700">
        Search projects
        <input type="search" value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Project name or location" className={fieldClass} />
      </label>
      <label className="text-sm font-medium text-slate-700 sm:min-w-44">
        Status
        <select value={status} onChange={(event) => onStatus(event.target.value)} className={fieldClass}>
          <option value="">All statuses</option>
          {PROJECT_STATUSES.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      {(search || status) && <Button variant="secondary" onClick={onClear}>Clear filters</Button>}
    </div>
  );
}
