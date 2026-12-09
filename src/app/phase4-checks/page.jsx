import { notFound } from "next/navigation";
import FinanceChecks from "./FinanceChecks";

export default function PhaseFourChecksPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return <FinanceChecks />;
}
