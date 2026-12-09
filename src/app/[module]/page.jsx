import { Suspense } from "react";
import { notFound } from "next/navigation";
import ModulePlaceholder from "@/components/shared/ModulePlaceholder";

const modules = {
  labour: {
    title: "Labour Management",
    description:
      "Worker registration, project assignment, attendance and wage management are being developed by Member 2.",
  },

  materials: {
    title: "Material Management",
    description:
      "Material inventory, purchases, consumption and shortage alerts are being developed by Member 2.",
  },

  "ai-insights": {
    title: "AI Insights",
    description:
      "Gemini-powered construction project risk analysis is being developed by Member 2.",
  },
};

export function generateStaticParams() {
  return Object.keys(modules).map((module) => ({ module }));
}

export default function TemporaryModulePage({ params }) {
  return (
    <Suspense fallback={<p role="status" className="text-sm text-slate-600">Loading module…</p>}>
      <TemporaryModuleContent params={params} />
    </Suspense>
  );
}

async function TemporaryModuleContent({ params }) {
  const { module } = await params;

  if (!Object.hasOwn(modules, module)) {
    notFound();
  }

  const details = modules[module];

  return (
    <ModulePlaceholder
      title={details.title}
      description={details.description}
    />
  );
}
