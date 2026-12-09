"use client";

import { useRef, useState } from "react";
import Button from "./Button";
import ErrorMessage from "./ErrorMessage";
import Modal from "./Modal";

export default function ConfirmDialog({ title, description, confirmLabel, onConfirm, onClose }) {
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      onClose();
    } catch (error) {
      setError(error.message);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose} busy={busy}>
      <p className="text-sm text-slate-600">{description}</p>
      {error && <div className="mt-4"><ErrorMessage message={error} /></div>}
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" disabled={busy} onClick={onClose}>Cancel</Button>
        <Button variant="danger" disabled={busy} onClick={confirm}>
          {busy ? "Deleting…" : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
