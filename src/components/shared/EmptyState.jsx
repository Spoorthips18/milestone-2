export default function EmptyState({ title, description, children }) {
  return (
    <div className="space-y-2 rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center">
      <p className="font-semibold text-slate-900">{title}</p>
      {description && <p className="text-sm text-slate-600">{description}</p>}
      {children && <div className="pt-2">{children}</div>}
    </div>
  );
}
