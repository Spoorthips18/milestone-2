import { LoaderCircle } from "lucide-react";

export default function LoadingSpinner({ label = "Loading…" }) {
  return (
    <p role="status" className="flex items-center justify-center gap-2 p-6 text-sm text-slate-600">
      <LoaderCircle size={18} aria-hidden="true" className="animate-spin text-emerald-600" />
      {label}
    </p>
  );
}
