"use client";

import { useState } from "react";
import Button from "@/components/shared/Button";
import { useExpenses } from "@/context/ExpenseContext";
import { useProjects } from "@/context/ProjectContext";
import { isValidUUID } from "@/lib/api/validators";
import { formatCurrency } from "@/lib/formatters";

const projectPrefix = "Phase 5 Context check ";
const expenseDescription = "BuildTrack Phase 5 temporary expense";

export default function ContextChecks() {
  const projects = useProjects();
  const expenses = useExpenses();
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState(null);
  const loading = projects.loading || expenses.loading;
  const loadError = projects.error || expenses.error;
  const fixtures = projects.projects.filter(({ name }) => (
    name.startsWith(projectPrefix) && isValidUUID(name.slice(projectPrefix.length))
  ));

  async function run(action) {
    setActionError(null);
    setBusy(true);
    try {
      await action();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function createFixture() {
    const project = await projects.createProject({
      name: projectPrefix + crypto.randomUUID(),
      location: "Kochi",
      budget: 100000,
      start_date: "2026-12-01",
      deadline: "2027-03-01",
    });
    try {
      await expenses.createExpense({
        project_id: project.id,
        category: "Materials",
        amount: 100,
        description: expenseDescription,
        expense_date: "2026-12-02",
      });
    } catch (error) {
      await projects.deleteProject(project.id);
      throw error;
    }
  }

  async function updateFixture(project, expense) {
    const [storedProject, storedExpense] = await Promise.all([
      projects.getProjectById(project.id),
      expenses.getExpenseById(expense.id),
    ]);
    if (storedExpense.project_id !== storedProject.id) {
      throw new Error("The test expense belongs to a different project.");
    }
    await projects.updateProject(storedProject.id, { progress: 35 });
    await expenses.updateExpense(storedExpense.id, { amount: 125.5 });
  }

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900">Phase 5 Context Checks</h2>
      {loading && <p role="status" className="text-sm text-slate-600">Loading projects and expenses…</p>}
      {loadError && <p role="alert" className="text-sm text-red-800">{loadError}</p>}

      {!loading && !loadError && (
        <p className="text-sm text-slate-600">
          Loaded {projects.projects.length} projects and {expenses.expenses.length} expenses.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button disabled={busy || loading || Boolean(loadError) || fixtures.length > 0} onClick={() => run(createFixture)}>
          Create Context test records
        </Button>
        <Button variant="secondary" disabled={busy || loading} onClick={() => run(() => Promise.all([
          projects.refreshProjects(), expenses.refreshExpenses(),
        ]))}>
          Refresh Context data
        </Button>
      </div>

      {!loading && !loadError && fixtures.length === 0 && (
        <p className="text-sm text-slate-600">No Phase 5 test records in this account.</p>
      )}

      {fixtures.map((project) => {
        const expense = expenses.getExpensesByProject(project.id).find((item) => item.description === expenseDescription);
        return (
          <article key={project.id} className="space-y-2 rounded-lg border border-slate-200 p-3 text-sm">
            <h3 className="break-all font-medium text-slate-900">{project.name}</h3>
            <p className="text-slate-700">
              Progress {project.progress}% · {expense ? `Expense ${formatCurrency(expense.amount)}` : "No test expense"}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" disabled={busy || !expense} onClick={() => run(() => updateFixture(project, expense))}>
                Update Context test records
              </Button>
              <Button variant="danger" disabled={busy || loading || Boolean(loadError)} onClick={() => run(async () => {
                if (expense) await expenses.deleteExpense(expense.id);
                await projects.deleteProject(project.id);
              })}>
                Remove Context test records
              </Button>
            </div>
          </article>
        );
      })}

      {busy && <p role="status" className="text-sm text-slate-600">Working…</p>}
      {actionError && <p role="alert" className="text-sm text-red-800">{actionError}</p>}
    </section>
  );
}
