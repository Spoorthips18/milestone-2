"use client";

import { useState } from "react";
import Button from "@/components/shared/Button";
import { isValidUUID } from "@/lib/api/validators";
import ContextChecks from "./ContextChecks";

const fieldClass = "mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";

export default function FinanceChecks() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [fixture, setFixture] = useState(null);
  const [otherFixture, setOtherFixture] = useState("");

  async function run(check, success) {
    setRunning(true);
    setResult(null);

    try {
      await import("../../../scripts/phase4-browser-tests.js");
      await check();
      setResult({ message: success });
    } catch (error) {
      setResult({ message: error.message, failed: true });
    } finally {
      setRunning(false);
    }
  }

  async function verifyOtherAccount(event) {
    event.preventDefault();
    await run(async () => {
      let ids;
      try {
        ids = JSON.parse(otherFixture);
      } catch {
        throw new Error("Paste the complete test IDs from the first account.");
      }
      if (!isValidUUID(ids?.projectId) || !isValidUUID(ids?.expenseId)) {
        throw new Error("The test IDs must include a valid project ID and expense ID.");
      }
      await globalThis.verifyFinanceIsolation(ids);
    }, "Cross-account isolation checks passed. Remove the test records from the first account.");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Finance Verification</h1>
      <ContextChecks />
      <h2 className="text-xl font-bold text-slate-900">Phase 4 API Checks</h2>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Project and expense CRUD</h3>
        <p className="text-sm text-slate-600">Run this under an existing test account. The check creates a temporary project and expense and removes them at the end.</p>
        <Button disabled={running} onClick={() => run(
          () => globalThis.runFinanceApiTests(),
          "CRUD checks passed and temporary records were removed."
        )}>
          Run CRUD checks
        </Button>
      </section>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Cross-account isolation</h3>
        <div className="space-y-3">
          <p className="text-sm text-slate-600">In the first account, create test records and keep this tab open. Copy the test IDs into a private window signed in with a different test account.</p>
          <Button disabled={running || Boolean(fixture)} onClick={() => run(async () => {
            setFixture(await globalThis.createFinanceFixture());
          }, "Test records created. Copy the test IDs below.")}>
            Create test records
          </Button>
          {fixture && (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">
                Test IDs to copy
                <textarea className={fieldClass} value={JSON.stringify(fixture)} readOnly rows={3} />
              </label>
              <Button variant="secondary" disabled={running} onClick={() => run(async () => {
                await globalThis.cleanFinanceFixture(fixture);
                setFixture(null);
              }, "Test records removed.")}>
                Remove test records
              </Button>
            </div>
          )}
        </div>

        <form onSubmit={verifyOtherAccount} className="space-y-3 border-t border-slate-200 pt-4">
          <label className="block text-sm font-medium text-slate-700">
            Test IDs from the first account
            <textarea className={fieldClass} value={otherFixture} onChange={(event) => setOtherFixture(event.target.value)} rows={3} required />
          </label>
          <Button type="submit" disabled={running || !otherFixture.trim()}>
            Verify isolation
          </Button>
        </form>
      </section>

      {running && <p role="status" className="text-sm text-slate-600">Running checks…</p>}
      {result && (
        <p role={result.failed ? "alert" : "status"} className={`rounded-lg p-4 text-sm ${result.failed ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}>
          {result.message}
        </p>
      )}
    </div>
  );
}
