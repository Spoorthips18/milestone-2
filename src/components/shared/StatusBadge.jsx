import { isProjectOverdue } from "@/lib/analytics";

const styles = {
  Planned: "bg-slate-100 text-slate-700",
  "In Progress": "bg-blue-50 text-blue-700",
  "On Hold": "bg-amber-50 text-amber-800",
  Completed: "bg-emerald-50 text-emerald-700",
};

const indiaDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
});

function todayInIndia() {
  const { year, month, day } = Object.fromEntries(indiaDate.formatToParts().map(({ type, value }) => [type, value]));
  return `${year}-${month}-${day}`;
}

export default function StatusBadge({ status, deadline }) {
  const badgeClass = "rounded-full px-2.5 py-1 text-xs font-medium";

  return (
    <div className="flex flex-wrap gap-2">
      <span className={`${badgeClass} ${styles[status] ?? styles.Planned}`}>{status}</span>
      {deadline && isProjectOverdue({ status, deadline }, todayInIndia()) && (
        <span className={`${badgeClass} bg-red-50 text-red-700`}>Overdue</span>
      )}
    </div>
  );
}
