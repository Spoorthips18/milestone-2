"use client";

import { createContext, useContext, useMemo } from "react";
import { useApiCollection } from "./useApiCollection";

const ExpenseContext = createContext(null);

function normalizeExpense(record) {
  // Project names come from ProjectContext, so edits there cannot leave a stale name here.
  const expense = { ...record };
  delete expense.projects;
  return expense;
}

function newestFirst(a, b) {
  return b.expense_date.localeCompare(a.expense_date) || b.created_at.localeCompare(a.created_at);
}

export function ExpenseProvider({ children, sessionSignal }) {
  const { items, loading, error, fetchItems, getById, create, update, remove } =
    useApiCollection("expenses", sessionSignal, normalizeExpense);

  const value = useMemo(() => {
    const expenses = [...items].sort(newestFirst);
    return {
      expenses,
      loading,
      error,
      fetchExpenses: fetchItems,
      getExpenseById: getById,
      createExpense: create,
      updateExpense: update,
      deleteExpense: remove,
      getExpensesByProject: (projectId) => {
        const id = typeof projectId === "string" ? projectId.toLowerCase() : null;
        return expenses.filter((expense) => expense.project_id === id);
      },
      refreshExpenses: fetchItems,
    };
  }, [items, loading, error, fetchItems, getById, create, update, remove]);

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (!context) throw new Error("useExpenses must be used within ExpenseProvider.");
  return context;
}
