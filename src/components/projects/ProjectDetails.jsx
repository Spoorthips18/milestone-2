"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import Button from "@/components/shared/Button";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import EmptyState from "@/components/shared/EmptyState";
import ErrorMessage from "@/components/shared/ErrorMessage";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import StatusBadge from "@/components/shared/StatusBadge";
import { useExpenses } from "@/context/ExpenseContext";
import { useProjects } from "@/context/ProjectContext";
import { isValidUUID } from "@/lib/api/validators";
import { formatCurrency, formatDate } from "@/lib/formatters";
import ProjectForm from "./ProjectForm";
import ProjectSummary from "./ProjectSummary";

function ExpenseHistory({ expenses }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-slate-900">Expense history</h2>
      {expenses.length === 0 ? <EmptyState title="No expenses recorded for this project" /> : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[30rem] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3">Date</th>
                <th scope="col" className="px-4 py-3">Category</th>
                <th scope="col" className="px-4 py-3">Description</th>
                <th scope="col" className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {expenses.map((expense) => (
                <tr key={expense.id}>
                  <td className="whitespace-nowrap px-4 py-3">{formatDate(expense.expense_date)}</td>
                  <td className="px-4 py-3">{expense.category}</td>
                  <td className="max-w-xs break-words px-4 py-3">{expense.description || "—"}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-medium">{formatCurrency(expense.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function ProjectDetails({ id }) {
  const router = useRouter();
  const { projects, loading, getProjectById, updateProject, deleteProject } = useProjects();
  const { loading: expensesLoading, error: expensesError, getExpensesByProject, refreshExpenses } = useExpenses();
  const [lookup, setLookup] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const validId = isValidUUID(id);
  const cached = projects.find((project) => project.id === id.toLowerCase());
  const project = cached ?? lookup?.project;

  useEffect(() => {
    if (!validId || cached || loading || deleted) return;

    let active = true;
    getProjectById(id).then(
      (project) => { if (active) setLookup({ project }); },
      (error) => { if (active) setLookup({ error }); }
    );
    return () => { active = false; };
  }, [id, validId, cached, loading, getProjectById, attempt, deleted]);

  let message;
  if (!validId || (!cached && lookup?.error?.status === 404)) {
    message = <EmptyState title="Project not found" description="This project may have been removed or may belong to another account." />;
  } else if (!cached && lookup?.error) {
    message = <ErrorMessage message={lookup.error.message} onRetry={() => {
      setLookup(null);
      setAttempt((value) => value + 1);
    }} />;
  } else if (deleted) {
    message = <LoadingSpinner label="Returning to projects…" />;
  } else if (!project) {
    message = <LoadingSpinner label="Loading project…" />;
  }

  const backLink = (
    <Link href="/projects" className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline">
      <ArrowLeft size={16} aria-hidden="true" /> Back to Projects
    </Link>
  );

  if (message) return <div className="space-y-5">{backLink}{message}</div>;

  const expenses = getExpensesByProject(project.id);
  const progress = Math.min(100, Math.max(0, Number(project.progress) || 0));

  return (
    <div className="space-y-6">
      {backLink}
      <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <header className="min-w-0 space-y-2">
            <StatusBadge status={project.status} deadline={project.deadline} />
            <h1 className="break-words text-2xl font-bold text-slate-900 sm:text-3xl">{project.name}</h1>
            <p className="flex items-start gap-2 text-sm text-slate-600">
              <MapPin size={16} aria-hidden="true" className="mt-0.5 shrink-0" /> <span className="min-w-0 break-words">{project.location}</span>
            </p>
          </header>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setEditing(true)}>Edit Project</Button>
            <Button variant="danger" onClick={() => setDeleting(true)}>Delete Project</Button>
          </div>
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <div><dt className="text-slate-600">Start date</dt><dd className="font-medium text-slate-900">{formatDate(project.start_date)}</dd></div>
          <div><dt className="text-slate-600">Deadline</dt><dd className="font-medium text-slate-900">{formatDate(project.deadline)}</dd></div>
        </dl>
        <div>
          <p className="mb-2 flex justify-between text-sm font-medium text-slate-700"><span>Project progress</span><span>{progress}%</span></p>
          <div role="progressbar" aria-label="Project progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-emerald-600" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </section>

      {expensesLoading ? <LoadingSpinner label="Loading project finances…" /> : expensesError ? (
        <ErrorMessage message={expensesError} onRetry={() => refreshExpenses().catch(() => {})} />
      ) : (
        <>
          <ProjectSummary budget={project.budget} expenses={expenses} />
          <ExpenseHistory expenses={expenses} />
        </>
      )}

      {editing && (
        <ProjectForm project={project} onSave={(data) => updateProject(project.id, data)} onClose={() => setEditing(false)} />
      )}
      {deleting && (
        <ConfirmDialog title="Delete project?" description={`Delete ${project.name}? This action is permanent.`} confirmLabel="Delete project" onClose={() => setDeleting(false)} onConfirm={async () => {
          await deleteProject(project.id);
          setDeleted(true);
          router.replace("/projects");
        }} />
      )}
    </div>
  );
}
