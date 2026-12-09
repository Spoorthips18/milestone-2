import { sumExpensePaise, toPaise } from "./finance.js";

export function totalProjectBudget(projects) {
  return projects.reduce((total, project) => total + toPaise(project.budget), 0) / 100;
}

export function totalExpenses(expenses) {
  return sumExpensePaise(expenses) / 100;
}

export function remainingBudget(budget, spent) {
  return (toPaise(budget) - toPaise(spent)) / 100;
}

export function budgetUtilization(budget, spent) {
  const budgetPaise = toPaise(budget);
  return budgetPaise > 0 ? (toPaise(spent) / budgetPaise) * 100 : null;
}

function groupExpenseAmounts(expenses, keyOf) {
  const groups = new Map();
  for (const expense of expenses) {
    const key = keyOf(expense);
    groups.set(key, (groups.get(key) ?? 0) + toPaise(expense.amount));
  }

  return new Map(Array.from(groups, ([key, amount]) => [key, amount / 100]));
}

export function expensesByProject(expenses) {
  return groupExpenseAmounts(expenses, (expense) => expense.project_id);
}

export function expensesByCategory(expenses) {
  return groupExpenseAmounts(expenses, (expense) => expense.category || "Other");
}

export function activeProjectCount(projects) {
  return projects.filter(({ status }) => status === "In Progress").length;
}

export function completedProjectCount(projects) {
  return projects.filter(({ status }) => status === "Completed").length;
}

export function isProjectOverdue({ status, deadline }, today) {
  return Boolean(deadline) && status !== "Completed" && deadline < today;
}

export function isBudgetOverrun(budget, spent) {
  return remainingBudget(budget, spent) < 0;
}
