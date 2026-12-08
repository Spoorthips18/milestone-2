"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  HardHat,
  LayoutDashboard,
  Building2,
  Users,
  Package,
  Wallet,
  Sparkles,
  X,
} from "lucide-react";

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Projects",
    href: "/projects",
    icon: Building2,
  },
  {
    name: "Labour",
    href: "/labour",
    icon: Users,
  },
  {
    name: "Materials",
    href: "/materials",
    icon: Package,
  },
  {
    name: "Expenses",
    href: "/expenses",
    icon: Wallet,
  },
  {
    name: "AI Insights",
    href: "/ai-insights",
    icon: Sparkles,
  },
];

export default function Sidebar({ isOpen, onClose }) {
  const pathname = usePathname();

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-white transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-6">
          <div className="rounded-xl bg-emerald-600 p-2.5">
            <HardHat size={25} />
          </div>

          <div className="flex-1">
            <h1 className="text-lg font-bold">
              BuildTrack AI
            </h1>

            <p className="text-xs text-slate-400">
              Construction Management
            </p>
          </div>

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={onClose}
            className="text-slate-400 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <nav
          aria-label="Main navigation"
          className="flex-1 overflow-y-auto px-4 py-6"
        >
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>

          <div className="space-y-2">
            {navigation.map(({ name, href, icon: Icon }) => {
              const isActive =
                pathname === href ||
                pathname.startsWith(`${href}/`);

              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onClose}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-emerald-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon size={20} />
                  <span>{name}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="rounded-xl bg-slate-800 p-4">
            <p className="text-sm font-semibold text-emerald-400">
              BuildTrack AI
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Milestone 2 Project
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Version 1.0
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}