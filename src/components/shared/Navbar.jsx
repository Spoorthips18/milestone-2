"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Menu, CalendarDays } from "lucide-react";

const pageTitles = {
  dashboard: "Dashboard",
  projects: "Projects",
  labour: "Labour Management",
  materials: "Material Management",
  expenses: "Expense Management",
  "ai-insights": "AI Insights",
};

export default function Navbar({ onMenuClick }) {
  const pathname = usePathname();

  const currentRoute = pathname.split("/")[1];

  const pageTitle =
    pageTitles[currentRoute] || "BuildTrack AI";

  const [today, setToday] = useState("");

  useEffect(() => {
    function updateDate() {
      const formattedDate = new Date().toLocaleDateString(
        "en-IN",
        {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "Asia/Kolkata",
        }
      );

      setToday(formattedDate);
    }

    const initialTimer = window.setTimeout(updateDate, 0);

    const interval = window.setInterval(
      updateDate,
      60000
    );

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-18 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <h2 className="truncate text-lg font-semibold text-slate-800 sm:text-xl">
          {pageTitle}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 text-sm text-slate-500 md:flex">
          <CalendarDays size={17} />

          <span>{today || "Loading date..."}</span>
        </div>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-semibold text-emerald-700">
            BT
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              Demo User
            </p>

            <p className="text-xs text-slate-500">
              Contractor
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}