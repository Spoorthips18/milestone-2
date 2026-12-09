import Button from "@/components/shared/Button";
import EmptyState from "@/components/shared/EmptyState";
import ProjectCard from "./ProjectCard";

export default function ProjectList({ projects, hasProjects, onAdd, onEdit, onDelete, onClear }) {
  if (projects.length === 0) {
    return hasProjects ? (
      <EmptyState title="No matching projects" description="Try a different name, location, or status.">
        <Button variant="secondary" onClick={onClear}>Clear filters</Button>
      </EmptyState>
    ) : (
      <EmptyState title="No projects yet">
        <Button onClick={onAdd}>Add your first project</Button>
      </EmptyState>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} onEdit={() => onEdit(project)} onDelete={() => onDelete(project)} />
      ))}
    </div>
  );
}
