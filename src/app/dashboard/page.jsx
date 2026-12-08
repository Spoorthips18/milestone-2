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

import {
  mockProjects,
  mockExpenses,
  mockResourceSummary,
} from "@/lib/mockData";

import { formatCurrency } from "@/lib/formatters";

export default function DashboardPage() {
  const [selectedProject, setSelectedProject] =
    useState("all");

  const projects =
    selectedProject === "all"
      ? mockProjects
      : mockProjects.filter(
          (project) => project.id === selectedProject
        );

  const projectIds = new Set(
    projects.map((project) => project.id)
  );

  const expenses = mockExpenses.filter((expense) =>
    projectIds.has(expense.project_id)
  );

  const totalProjects = projects.length;

  const activeProjects = projects.filter(
    (project) => project.status === "In Progress"
  ).length;

  const totalBudget = projects.reduce(
    (total, project) =>
      total + Number(project.budget),
    0
  );

  const totalExpenses = expenses.reduce(
    (total, expense) =>
      total + Number(expense.amount),
    0
  );

  const remainingBudget = totalBudget - totalExpenses;

  const budgetUsed =
    totalBudget > 0
      ? (totalExpenses / totalBudget) * 100
      : 0;

  const stats = [
    {
      title: "Total Projects",
      value: totalProjects,
      icon: Building2,
      description: "Projects in selected view",
      color: "emerald",
    },
    {
      title: "Active Projects",
      value: activeProjects,
      icon: Activity,
      description: "Currently in progress",
      color: "blue",
    },
    {
      title: "Total Budget",
      value: formatCurrency(totalBudget),
      icon: Wallet,
      description: "Combined project budgets",
      color: "emerald",
    },
    {
      title: "Total Expenses",
      value: formatCurrency(totalExpenses),
      icon: IndianRupee,
      description: "Recorded project spending",
      color: "amber",
    },
    {
      title: "Total Workers",
      value: mockResourceSummary.totalWorkers,
      icon: Users,
      description: "All projects · Mock data",
      color: "purple",
    },
    {
      title: "Low Stock Materials",
      value: mockResourceSummary.lowStockMaterials,
      icon: Package,
      description: "All projects · Mock data",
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
            value={selectedProject}
            onChange={(event) =>
              setSelectedProject(event.target.value)
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 sm:w-60"
          >
            <option value="all">
              All Projects
            </option>

            {mockProjects.map((project) => (
              <option
                key={project.id}
                value={project.id}
              >
                {project.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <Info size={19} className="mt-0.5 shrink-0" />

        <p>
          <strong>Demo mode:</strong> This dashboard
          currently uses temporary mock data. Supabase
          and resource management integration will be
          completed in upcoming phases.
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
                remainingBudget < 0
                  ? "text-red-700"
                  : "text-emerald-800"
              }`}
            >
              {formatCurrency(remainingBudget)}
            </h2>
          </div>

          <div className="text-right">
            <p className="text-sm text-slate-600">
              Budget Utilization
            </p>

            <p className="mt-1 text-xl font-bold text-slate-800">
              {budgetUsed.toFixed(1)}%
            </p>
          </div>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-emerald-100">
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
        </div>

        {remainingBudget < 0 && (
          <p className="mt-3 text-sm font-medium text-red-700">
            Warning: Recorded expenses exceed the budget.
          </p>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="min-w-0 xl:col-span-3">
          <BudgetChart
            projects={projects}
            expenses={expenses}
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