"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ExpenseProvider } from "./ExpenseContext";
import { ProjectProvider } from "./ProjectContext";

export default function AppProviders({ children }) {
  const [account, setAccount] = useState(undefined);
  const generation = useRef(0);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    let current = null;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const id = session?.user.id;
      if (id && current?.id === id) return;

      current?.controller.abort();
      current = id ? { id, key: ++generation.current, controller: new AbortController() } : null;
      setAccount(current);
    });
    return () => {
      active = false;
      current?.controller.abort();
      subscription.unsubscribe();
    };
  }, []);

  if (account === undefined) {
    return <p role="status" className="text-sm text-slate-600">Loading your session…</p>;
  }

  if (!account) {
    return <Link href="/login" className="text-sm font-medium text-emerald-700">Sign in to BuildTrack AI</Link>;
  }

  return (
    <ProjectProvider key={account.key} sessionSignal={account.controller.signal}>
      <ExpenseProvider sessionSignal={account.controller.signal}>{children}</ExpenseProvider>
    </ProjectProvider>
  );
}
