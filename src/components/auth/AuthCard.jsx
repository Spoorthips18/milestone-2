import { HardHat } from "lucide-react";

export default function AuthCard({
  title,
  description,
  children,
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">

      <div className="w-full max-w-md">

        <div className="mb-8 text-center">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg">
            <HardHat size={34} />
          </div>

          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            BuildTrack AI
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Smart Construction Management System
          </p>

        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

          <h2 className="text-2xl font-bold text-slate-900">
            {title}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {description}
          </p>

          <div className="mt-6">
            {children}
          </div>

        </section>

        <p className="mt-6 text-center text-xs text-slate-400">
          BuildTrack AI · Milestone 2 Project
        </p>

      </div>

    </main>
  );
}