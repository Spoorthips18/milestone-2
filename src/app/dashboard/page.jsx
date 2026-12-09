"use client";

import { useState } from "react";

import {
  Building2,
  Activity,
  Wallet,
  IndianRupee,
  Users,
  Package,
  Info,
} from "lucide-react";

import StatCard from "@/components/dashboard/StatCard";
import BudgetChart from "@/components/dashboard/BudgetChart";
import ExpenseChart from "@/components/dashboard/ExpenseChart";
import ProjectProgress from "@/components/dashboard/ProjectProgress";
import RecentExpenses from "@/components/dashboard/RecentExpenses";
import ErrorMessage from "@/components/shared/ErrorMessage";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { useProjects } from "@/context/ProjectContext";
import { useExpenses } from "@/context/ExpenseContext";

import {
  activeProjectCount,
  budgetUtilization,
  expensesByProject,
  isBudgetOverrun,
  remainingBudget,
  totalExpenses,
  totalProjectBudget,
} from "@/lib/analytics";

import { formatCurrency } from "@/lib/formatters";

export default function DashboardPage() {
  const projectContext = useProjects();
  const expenseContext = useExpenses();
  const [selection, setSelection] = useState("all");

  if (projectContext.loading || expenseContext.loading) {
    return <LoadingSpinner label="Loading dashboard…" />;
  }

  const error = projectContext.error || expenseContext.error;
  if (error) {
    return <ErrorMessage message={error} onRetry={() => {
      if (projectContext.error) projectContext.refreshProjects().catch(() => {});
      if (expenseContext.error) expenseContext.refreshExpenses().catch(() => {});
    }} />;
  }

  const allProjects = projectContext.projects;
  const selectedProject = allProjects.find((project) => project.id === selection);
  const projects = selectedProject ? [selectedProject] : allProjects;
  const expenses = selectedProject
    ? expenseContext.getExpensesByProject(selectedProject.id)
    : expenseContext.expenses;

  const budget = totalProjectBudget(projects);
  const spent = totalExpenses(expenses);
  const remaining = remainingBudget(budget, spent);
  const budgetUsed = budgetUtilization(budget, spent);
  const spendingByProject = expensesByProject(expenses);
  const overBudgetProjects = projects.filter((project) => (
    isBudgetOverrun(project.budget, spendingByProject.get(project.id) ?? 0)
  ));
  const budgetWarning = remaining < 0
    ? "Recorded expenses exceed the budget for this view."
    : overBudgetProjects.length > 0
      ? `${overBudgetProjects.length} ${overBudgetProjects.length === 1 ? "project is" : "projects are"} over budget.`
      : null;

  const stats = [
    {
      title: "Total Projects",
      value: projects.length,
      icon: Building2,
      description: "Projects in selected view",
      color: "emerald",
    },
    {
      title: "Active Projects",
      value: activeProjectCount(projects),
      icon: Activity,
      description: "Currently in progress",
      color: "blue",
    },
    {
      title: "Total Budget",
      value: formatCurrency(budget),
      icon: Wallet,
      description: "Combined project budgets",
      color: "emerald",
    },
    {
      title: "Total Expenses",
      value: formatCurrency(spent),
      icon: IndianRupee,
      description: "Recorded project spending",
      color: "amber",
    },
    {
      title: "Total Workers",
      value: "Pending",
      icon: Users,
      description: "Global worker count",
      color: "purple",
    },
    {
      title: "Low Stock Materials",
      value: "Pending",
      icon: Package,
      description: "Global low-stock count",
      color: "red",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Project Overview
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor your construction operations in one place.
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="project-filter"
            className="text-xs font-medium text-slate-500"
          >
            Filter by project
          </label>

          <select
            id="project-filter"
            value={selectedProject?.id ?? "all"}
            onChange={(event) =>
              setSelection(event.target.value)
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 sm:w-60"
          >
            <option value="all">
              All Projects
            </option>

            {allProjects.map((project) => (
              <option
                key={project.id}
                value={project.id}
              >
                {project.name} · {project.location}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <Info size={19} aria-hidden="true" className="mt-0.5 shrink-0" />

        <p>
          Labour and material summaries are pending integration.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <section className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-emerald-700">
              Remaining Budget
            </p>

            <h2
              className={`mt-1 text-2xl font-bold ${
                remaining < 0
                  ? "text-red-700"
                  : "text-emerald-800"
              }`}
            >
              {formatCurrency(remaining)}
            </h2>
          </div>

          <div className="text-right">
            <p className="text-sm text-slate-600">
              Budget Utilization
            </p>

            <p className="mt-1 text-xl font-bold text-slate-800">
              {budgetUsed === null ? "—" : `${budgetUsed.toFixed(1)}%`}
            </p>
          </div>
        </div>

        {budgetUsed !== null ? <div aria-hidden="true" className="mt-4 h-3 overflow-hidden rounded-full bg-emerald-100">
          <div
            className={`h-full rounded-full transition-all ${
              budgetUsed > 100
                ? "bg-red-500"
                : "bg-emerald-600"
            }`}
            style={{
              width: `${Math.min(
                100,
                Math.max(0, budgetUsed)
              )}%`,
            }}
          />
        </div> : <p className="mt-3 text-sm text-slate-600">Budget utilization needs a budget greater than zero.</p>}

        {budgetWarning && (
          <p className="mt-3 text-sm font-medium text-red-700">
            {budgetWarning}
          </p>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="min-w-0 xl:col-span-3">
          <BudgetChart
            projects={projects}
            spendingByProject={spendingByProject}
          />
        </div>

        <div className="min-w-0 xl:col-span-2">
          <ExpenseChart expenses={expenses} />
        </div>
      </div>

      <ProjectProgress projects={projects} />

      <RecentExpenses
        expenses={expenses}
        projects={projects}
      />
    </div>
  );
}
