"use client";

import { useRef, useState } from "react";
import Button from "@/components/shared/Button";
import ErrorMessage from "@/components/shared/ErrorMessage";
import Modal from "@/components/shared/Modal";
import { PROJECT_STATUSES, validateProject } from "@/lib/api/validators";

const fields = [
  { name: "name", label: "Project name", type: "text" },
  { name: "location", label: "Location", type: "text" },
  { name: "budget", label: "Budget (₹)", type: "number", min: 0, step: "0.01" },
  { name: "progress", label: "Progress (%)", type: "number", min: 0, max: 100, step: 1 },
  { name: "start_date", label: "Start date", type: "date" },
  { name: "deadline", label: "Deadline", type: "date" },
];

const fieldClass = "mt-2 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:border-emerald-600 focus:outline-emerald-600";

export default function ProjectForm({ project, onSave, onClose }) {
  const [original] = useState(project);
  const [values, setValues] = useState(() => ({
    ...Object.fromEntries(fields.map(({ name }) => [name, String(project?.[name] ?? (name === "progress" ? 0 : ""))])),
    status: project?.status ?? "Planned",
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

    const validation = validateProject({
      ...values,
      budget: values.budget === "" ? NaN : Number(values.budget),
      progress: values.progress === "" ? NaN : Number(values.progress),
    });
    if (validation.error) {
      setError(validation.error);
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

  const statusHint = values.status === "Completed" && Number(values.progress) !== 100
    ? "Completed projects normally have 100% progress."
    : values.status !== "Completed" && Number(values.progress) === 100
      ? "Progress is 100%. Select Completed if the project is finished."
      : null;

  return (
    <Modal title={project ? "Edit project" : "Add project"} onClose={onClose} busy={busy}>
      <form onSubmit={submit} className="space-y-4">
        <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
          {fields.map(({ name, label, ...attributes }) => (
            <label key={name} className="min-w-0 text-sm font-medium text-slate-700">
              {label}
              <input {...attributes} name={name} value={values[name]} onChange={change} required className={fieldClass} />
            </label>
          ))}
          <label className="text-sm font-medium text-slate-700 sm:col-span-2">
            Status
            <select name="status" value={values.status} onChange={change} className={fieldClass}>
              {PROJECT_STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
        </fieldset>
        {statusHint && <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{statusHint}</p>}
        {error && <ErrorMessage message={error} />}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" disabled={busy}>{busy ? "Saving…" : project ? "Save changes" : "Create project"}</Button>
        </div>
      </form>
    </Modal>
  );
}
