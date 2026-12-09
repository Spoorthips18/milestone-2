import Link from "next/link";
import Button from "@/components/shared/Button";
import { formatCurrency, formatDate } from "@/lib/formatters";

const categoryStyles = {
  Materials: "bg-emerald-50 text-emerald-800",
  Labour: "bg-blue-50 text-blue-800",
  Equipment: "bg-purple-50 text-purple-800",
  Transport: "bg-amber-50 text-amber-900",
  Other: "bg-slate-100 text-slate-700",
};

export default function ExpenseTable({ expenses, projectNames, onEdit, onDelete }) {
  const editable = Boolean(onEdit && onDelete);

  return (
    <div role="region" aria-label="Expense records" tabIndex={0} className="min-w-0 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm focus-visible:outline-emerald-600">
      <table className={`w-full text-left text-sm ${editable ? "min-w-[48rem]" : "min-w-[30rem]"}`}>
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            {projectNames && <th scope="col" className="px-4 py-3">Project</th>}
            <th scope="col" className="px-4 py-3">Date</th>
            <th scope="col" className="px-4 py-3">Category</th>
            <th scope="col" className="px-4 py-3">Description</th>
            <th scope="col" className="px-4 py-3 text-right">Amount</th>
            {editable && <th scope="col" className="px-4 py-3 text-right">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700">
          {expenses.map((expense) => (
            <tr key={expense.id} className="hover:bg-slate-50">
              {projectNames && (
                <td className="max-w-48 break-words px-4 py-3 font-medium">
                  <Link href={`/projects/${expense.project_id}`} className="text-emerald-700 hover:underline">
                    {projectNames.get(expense.project_id) ?? "View project"}
                  </Link>
                </td>
              )}
              <td className="whitespace-nowrap px-4 py-3">{formatDate(expense.expense_date)}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${categoryStyles[expense.category] ?? categoryStyles.Other}`}>{expense.category}</span>
              </td>
              <td className="max-w-xs break-words px-4 py-3">{expense.description || "—"}</td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-900">{formatCurrency(expense.amount)}</td>
              {editable && (
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" onClick={() => onEdit(expense)} className="px-3 py-1.5">Edit</Button>
                    <Button variant="danger" onClick={() => onDelete(expense)} className="px-3 py-1.5">Delete</Button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
