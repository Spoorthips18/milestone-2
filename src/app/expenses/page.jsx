"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import ExpenseFilters, { EMPTY_EXPENSE_FILTERS, filterExpenses } from "@/components/expenses/ExpenseFilters";
import ExpenseForm from "@/components/expenses/ExpenseForm";
import ExpenseSummary from "@/components/expenses/ExpenseSummary";
import ExpenseTable from "@/components/expenses/ExpenseTable";
import Button from "@/components/shared/Button";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import EmptyState from "@/components/shared/EmptyState";
import ErrorMessage from "@/components/shared/ErrorMessage";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { useExpenses } from "@/context/ExpenseContext";
import { useProjects } from "@/context/ProjectContext";
import { formatCurrency } from "@/lib/formatters";

export default function ExpensesPage() {
  const projects = useProjects();
  const expenses = useExpenses();
  const [selectedFilters, setFilters] = useState(EMPTY_EXPENSE_FILTERS);
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [feedback, setFeedback] = useState("");

  const loading = projects.loading || expenses.loading;
  const loadError = projects.error || expenses.error;
  const canAdd = !loading && !loadError && projects.projects.length > 0;
  const projectNames = new Map(projects.projects.map(({ id, name }) => [id, name]));
  const filters = selectedFilters.projectId && !projectNames.has(selectedFilters.projectId)
    ? { ...selectedFilters, projectId: "" }
    : selectedFilters;
  const hasFilters = Object.values(filters).some((value) => value.trim());
  const invalidRange = Boolean(filters.from && filters.to && filters.from > filters.to);
  const visibleExpenses = hasFilters ? filterExpenses(expenses.expenses, filters, projectNames) : expenses.expenses;

  function changeFilters(next) {
    setFilters(next);
    setFeedback("");
  }

  const clearFilters = () => changeFilters(EMPTY_EXPENSE_FILTERS);
  const addExpense = () => setForm({ expense: null });

  async function saveExpense(data) {
    const original = form.expense;
    const saved = original ? await expenses.updateExpense(original.id, data) : await expenses.createExpense(data);
    const visible = !invalidRange && filterExpenses([saved], filters, projectNames).length > 0;
    const message = original ? "Expense updated." : "Expense added.";
    setFeedback(visible ? message : "Expense saved. Clear the filters to see it in the table.");
  }

  return (
    <div className="min-w-0 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Expense Management</h1>
          <p className="mt-1 text-sm text-slate-600">Record and track project spending by category and date.</p>
        </div>
        <Button onClick={addExpense} disabled={!canAdd}><Plus size={18} aria-hidden="true" /> Add Expense</Button>
      </header>

      {loading ? <LoadingSpinner label="Loading expenses…" /> : loadError ? (
        <ErrorMessage message={loadError} onRetry={() => {
          if (projects.error) projects.refreshProjects().catch(() => {});
          if (expenses.error) expenses.refreshExpenses().catch(() => {});
        }} />
      ) : (
        <>
          <ExpenseSummary expenses={expenses.expenses} filtered={hasFilters && !invalidRange ? visibleExpenses : null} />
          {feedback && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{feedback}</p>}
          {projects.projects.length === 0 ? (
            <EmptyState title="Create a project first" description="An expense must belong to one of your projects.">
              <Link href="/projects" className="font-medium text-emerald-700 underline">Go to Projects</Link>
            </EmptyState>
          ) : (
            <>
              <ExpenseFilters filters={filters} projects={projects.projects} onChange={changeFilters} onClear={clearFilters} invalidRange={invalidRange} />
              {!invalidRange && (visibleExpenses.length > 0 ? (
                <ExpenseTable expenses={visibleExpenses} projectNames={projectNames} onEdit={(expense) => setForm({ expense })} onDelete={setDeleting} />
              ) : hasFilters ? (
                <EmptyState title="No matching expenses">
                  <Button variant="secondary" onClick={clearFilters}>Clear Filters</Button>
                </EmptyState>
              ) : (
                <EmptyState title="No expenses yet">
                  <Button onClick={addExpense}>Add your first expense</Button>
                </EmptyState>
              ))}
            </>
          )}
        </>
      )}

      {form && <ExpenseForm expense={form.expense} projects={projects.projects} selectedProjectId={filters.projectId} onSave={saveExpense} onClose={() => setForm(null)} />}
      {deleting && (
        <ConfirmDialog title="Delete expense?" description={`Delete this ${formatCurrency(deleting.amount)} ${deleting.category.toLowerCase()} expense? This action is permanent.`} confirmLabel="Delete expense" onClose={() => setDeleting(null)} onConfirm={async () => {
          await expenses.deleteExpense(deleting.id);
          setFeedback("Expense deleted.");
        }} />
      )}
    </div>
  );
}
