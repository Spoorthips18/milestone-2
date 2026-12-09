const colorStyles = {
  emerald: "bg-emerald-50 text-emerald-600",
  blue: "bg-blue-50 text-blue-600",
  amber: "bg-amber-50 text-amber-600",
  purple: "bg-purple-50 text-purple-600",
  red: "bg-red-50 text-red-600",
};

export default function StatCard({
  title,
  value,
  icon: Icon,
  description,
  color = "emerald",
}) {
  return (
    <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div
          className={`shrink-0 rounded-lg p-2.5 ${
            colorStyles[color] || colorStyles.emerald
          }`}
        >
          {Icon && <Icon size={21} aria-hidden="true" />}
        </div>
      </div>

      <h3 className="mt-3 break-words text-2xl font-bold text-slate-900">
        {value}
      </h3>

      {description && (
        <p className="mt-2 text-xs text-slate-500">
          {description}
        </p>
      )}
    </article>
  );
}
