import { MapPin, CalendarDays } from "lucide-react";
import { formatDate } from "@/lib/formatters";

const statusStyles = {
  Planned: "bg-slate-100 text-slate-600",
  "In Progress": "bg-blue-50 text-blue-700",
  "On Hold": "bg-amber-50 text-amber-700",
  Completed: "bg-emerald-50 text-emerald-700",
};

export default function ProjectProgress({
  projects = [],
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-800">
        Project Progress
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Monitor construction progress and deadlines.
      </p>

      {projects.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500">
          No projects available.
        </p>
      ) : (
        <div className="mt-5 divide-y divide-slate-100">
          {projects.map((project) => {
            const progress = Math.min(
              100,
              Math.max(0, Number(project.progress) || 0)
            );

            return (
              <article
                key={project.id}
                className="py-5 first:pt-0 last:pb-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold text-slate-800">
                    {project.name}
                  </h3>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      statusStyles[project.status] ||
                      statusStyles.Planned
                    }`}
                  >
                    {project.status}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} />
                    {project.location}
                  </span>

                  <span className="flex items-center gap-1">
                    <CalendarDays size={14} />
                    Due: {formatDate(project.deadline)}
                  </span>
                </div>

                <div className="mt-4 flex justify-between text-sm">
                  <span className="text-slate-500">
                    Completion
                  </span>

                  <span className="font-semibold text-emerald-700">
                    {progress}%
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label={`${project.name} completion`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                  className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
                >
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}