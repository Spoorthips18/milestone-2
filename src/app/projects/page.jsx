"use client";

import { useState } from "react";
import { Activity, Building2, CircleCheck, Plus } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import ProjectFilters from "@/components/projects/ProjectFilters";
import ProjectForm from "@/components/projects/ProjectForm";
import ProjectList from "@/components/projects/ProjectList";
import Button from "@/components/shared/Button";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import ErrorMessage from "@/components/shared/ErrorMessage";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { useProjects } from "@/context/ProjectContext";

export default function ProjectsPage() {
  const { projects, loading, error, refreshProjects, createProject, updateProject, deleteProject } = useProjects();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const term = search.trim().toLowerCase();
  const visibleProjects = projects.filter((project) => (
    (!status || project.status === status) &&
    (project.name.toLowerCase().includes(term) || project.location.toLowerCase().includes(term))
  ));
  const active = projects.filter((project) => project.status === "In Progress").length;
  const completed = projects.filter((project) => project.status === "Completed").length;
  const addProject = () => setForm({ project: null });

  function clearFilters() {
    setSearch("");
    setStatus("");
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Project Management</h1>
          <p className="mt-1 text-sm text-slate-600">Manage construction projects, budgets, schedules, and progress.</p>
        </div>
        <Button onClick={addProject}><Plus size={18} aria-hidden="true" /> Add Project</Button>
      </header>

      {loading ? <LoadingSpinner label="Loading projects…" /> : error ? (
        <ErrorMessage message={error} onRetry={() => refreshProjects().catch(() => {})} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard title="Total projects" value={projects.length} icon={Building2} />
            <StatCard title="Active projects" value={active} icon={Activity} color="blue" />
            <StatCard title="Completed projects" value={completed} icon={CircleCheck} />
          </div>
          {projects.length > 0 && (
            <ProjectFilters search={search} status={status} onSearch={setSearch} onStatus={setStatus} onClear={clearFilters} />
          )}
          <ProjectList projects={visibleProjects} hasProjects={projects.length > 0} onAdd={addProject} onEdit={(project) => setForm({ project })} onDelete={setDeleting} onClear={clearFilters} />
        </>
      )}

      {form && (
        <ProjectForm project={form.project} onSave={form.project ? (data) => updateProject(form.project.id, data) : createProject} onClose={() => setForm(null)} />
      )}
      {deleting && (
        <ConfirmDialog title="Delete project?" description={`Delete ${deleting.name}? This action is permanent.`} confirmLabel="Delete project" onConfirm={() => deleteProject(deleting.id)} onClose={() => setDeleting(null)} />
      )}
    </div>
  );
}
