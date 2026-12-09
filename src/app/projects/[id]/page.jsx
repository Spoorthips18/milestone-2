import { Suspense } from "react";
import ProjectDetails from "@/components/projects/ProjectDetails";
import LoadingSpinner from "@/components/shared/LoadingSpinner";

async function ProjectRoute({ params }) {
  const { id } = await params;
  return <ProjectDetails key={id} id={id} />;
}

export default function ProjectPage({ params }) {
  return (
    <Suspense fallback={<LoadingSpinner label="Loading project…" />}>
      <ProjectRoute params={params} />
    </Suspense>
  );
}
