"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import Button from "@/components/shared/Button";
import ErrorMessage from "@/components/shared/ErrorMessage";
import Modal from "@/components/shared/Modal";
import { EXPENSE_CATEGORIES, validateExpense } from "@/lib/api/validators";

const fieldClass = "mt-2 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:border-emerald-600 focus:outline-emerald-600";

export default function ExpenseForm({ expense, projects, selectedProjectId, onSave, onClose }) {
  const [original] = useState(expense);
  const [values, setValues] = useState(() => ({
    project_id: expense?.project_id ?? selectedProjectId ?? "",
    category: expense?.category ?? "",
    amount: String(expense?.amount ?? ""),
    description: expense?.description ?? "",
    expense_date: expense?.expense_date ?? "",
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);

  function change(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;

    const validation = validateExpense({ ...values, amount: Number(values.amount) });
    if (validation.error) {
      setError(validation.error);
      return;
    }
    if (!projects.some((project) => project.id === validation.data.project_id)) {
      setError("Select a project from your project list.");
      return;
    }

    const data = original ? Object.fromEntries(Object.entries(validation.data).filter(([field, value]) => (
      String(original[field]) !== String(value)
    ))) : validation.data;
    if (Object.keys(data).length === 0) {
      onClose();
      return;
    }

    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await onSave(data);
      onClose();
    } catch (error) {
      setError(error.message);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <Modal title={expense ? "Edit expense" : "Add expense"} onClose={onClose} busy={busy}>
      {projects.length === 0 ? (
        <p className="text-sm text-slate-700">
          <Link href="/projects" className="font-medium text-emerald-700 underline">Create a project</Link> before recording an expense.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
            <label className="min-w-0 text-sm font-medium text-slate-700 sm:col-span-2">
              Project
              <select name="project_id" value={values.project_id} onChange={change} required className={fieldClass}>
                <option value="">Select a project</option>
                {projects.map(({ id, name, location }) => <option key={id} value={id}>{name} · {location}</option>)}
              </select>
            </label>
            <label className="min-w-0 text-sm font-medium text-slate-700">
              Category
              <select name="category" value={values.category} onChange={change} required className={fieldClass}>
                <option value="">Select a category</option>
                {EXPENSE_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <label className="min-w-0 text-sm font-medium text-slate-700">
              Amount (₹)
              <input type="number" name="amount" min="0.01" step="0.01" inputMode="decimal" value={values.amount} onChange={change} required className={fieldClass} />
            </label>
            <label className="min-w-0 text-sm font-medium text-slate-700">
              Expense date
              <input type="date" name="expense_date" value={values.expense_date} onChange={change} required className={fieldClass} />
            </label>
            <label className="min-w-0 text-sm font-medium text-slate-700 sm:col-span-2">
              Description <span className="font-normal text-slate-500">(optional)</span>
              <textarea name="description" rows={3} value={values.description} onChange={change} className={fieldClass} />
            </label>
          </fieldset>
          {error && <ErrorMessage message={error} />}
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
            <Button type="submit" disabled={busy}>{busy ? "Saving…" : expense ? "Save changes" : "Create expense"}</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
