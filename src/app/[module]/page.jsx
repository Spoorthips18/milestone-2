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

export default async function TemporaryModulePage({
  params,
}) {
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