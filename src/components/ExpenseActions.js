"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import Modal from "./Modal";
import ExpenseForm from "./ExpenseForm";

export function AddExpenseButton({ today }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-primary">
        <Plus className="size-4" aria-hidden="true" />
        Add expense
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Add expense">
        <ExpenseForm
          today={today}
          onCancel={() => setOpen(false)}
          onSuccess={() => setOpen(false)}
        />
      </Modal>
    </>
  );
}
