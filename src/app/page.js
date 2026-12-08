
import {
  HardHat,
  Building2,
  Wallet,
  Users,
  Package,
} from "lucide-react";

const features = [
  {
    title: "Project Management",
    description: "Track construction projects and deadlines.",
    icon: Building2,
  },
  {
    title: "Expense Management",
    description: "Monitor budgets and project expenses.",
    icon: Wallet,
  },
  {
    title: "Labour Management",
    description: "Manage workers, attendance and wages.",
    icon: Users,
  },
  {
    title: "Material Management",
    description: "Track material inventory and consumption.",
    icon: Package,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <div className="mb-16 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-600 p-3 text-white">
            <HardHat size={28} />
          </div>

          <div>
            <h1 className="text-xl font-bold">
              BuildTrack AI
            </h1>
            <p className="text-sm text-slate-500">
              Smart Construction Management
            </p>
          </div>
        </div>

        <section className="mb-12 text-center">
          <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-700">
            Milestone 2 Project
          </span>

          <h2 className="mt-6 text-4xl font-bold tracking-tight md:text-5xl">
            Build smarter.
            <span className="block text-emerald-600">
              Manage better.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-slate-600">
            A centralized construction management platform
            for projects, expenses, labour, materials and
            AI-powered insights.
          </p>
        </section>

        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ title, description, icon: Icon }) => (
            <article
              key={title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <Icon className="mb-4 text-emerald-600" size={28} />

              <h3 className="font-semibold">{title}</h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {description}
              </p>
            </article>
          ))}
        </section>

        <div className="mt-10 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
          <p className="font-medium text-emerald-800">
            Phase 1: Application setup successful
          </p>

          <p className="mt-1 text-sm text-emerald-700">
            Management modules are currently under development.
          </p>
        </div>

        <footer className="mt-12 text-center text-sm text-slate-400">
          BuildTrack AI | College Milestone 2
        </footer>
      </div>
    </main>
  );
}
