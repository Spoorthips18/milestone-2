import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import Button from "@/components/shared/Button";
import StatusBadge from "@/components/shared/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/formatters";

export default function ProjectCard({ project, onEdit, onDelete }) {
  return (
    <article className="flex min-w-0 flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="space-y-2">
        <StatusBadge status={project.status} deadline={project.deadline} />
        <h2 className="break-words text-lg font-semibold text-slate-900">
          <Link href={`/projects/${project.id}`} className="text-emerald-700 hover:underline">{project.name}</Link>
        </h2>
        <p className="flex items-start gap-2 text-sm text-slate-600"><MapPin size={16} aria-hidden="true" className="mt-0.5 shrink-0" /><span className="min-w-0 break-words">{project.location}</span></p>
        <p className="flex items-center gap-2 text-sm text-slate-600"><CalendarDays size={16} aria-hidden="true" /> Due {formatDate(project.deadline)}</p>
      </div>
      <dl className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3">
        <div className="min-w-0"><dt className="text-xs text-slate-500">Budget</dt><dd className="break-words text-sm font-semibold text-slate-900">{formatCurrency(project.budget)}</dd></div>
        <div><dt className="text-xs text-slate-500">Progress</dt><dd className="text-sm font-semibold text-slate-900">{project.progress}%</dd></div>
      </dl>
      <div className="mt-auto flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onEdit} className="px-3 py-1.5">Edit</Button>
        <Button variant="danger" onClick={onDelete} className="px-3 py-1.5">Delete</Button>
      </div>
    </article>
  );
}
