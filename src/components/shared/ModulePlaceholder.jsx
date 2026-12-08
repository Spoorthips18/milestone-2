import Link from "next/link";
import {
  Construction,
  ArrowLeft,
} from "lucide-react";

export default function ModulePlaceholder({
  title,
  description,
}) {
  return (
    <section className="flex min-h-[65vh] items-center justify-center">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <Construction size={40} />
        </div>

        <h1 className="mt-6 text-2xl font-bold text-slate-900">
          {title}
        </h1>

        <p className="mt-3 leading-relaxed text-slate-500">
          {description}
        </p>

        <p className="mt-4 text-sm font-medium text-amber-600">
          Module under development
        </p>

        <Link
          href="/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>
      </div>
    </section>
  );
}