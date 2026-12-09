"use client";

import { createContext, useContext, useMemo } from "react";
import { useApiCollection } from "./useApiCollection";

const ProjectContext = createContext(null);

export function ProjectProvider({ children, sessionSignal }) {
  const { items, loading, error, fetchItems, getById, create, update, remove } =
    useApiCollection("projects", sessionSignal);

  const value = useMemo(() => ({
    projects: items,
    loading,
    error,
    fetchProjects: fetchItems,
    getProjectById: getById,
    createProject: create,
    updateProject: update,
    deleteProject: remove,
    refreshProjects: fetchItems,
  }), [items, loading, error, fetchItems, getById, create, update, remove]);

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProjects() {
  const context = useContext(ProjectContext);
  if (!context) throw new Error("useProjects must be used within ProjectProvider.");
  return context;
}
