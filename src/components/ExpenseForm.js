"use client";

import { createExpense } from "@/app/actions/expenses";
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_LABELS } from "@/lib/expense-categories";
import { useFormAction } from "./useFormAction";

export default function ExpenseForm({ today, onCancel, onSuccess }) {
  const { state, pending, formRef, onSubmit } = useFormAction(createExpense, {
    onSuccess,
  });

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-3">
      <div>
        <label htmlFor="ex-title" className="label">Title</label>
        <input
          id="ex-title"
          name="title"
          required
          maxLength={120}
          autoFocus
          className="input"
          placeholder="e.g. Teacher salary, Electricity bill"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="ex-category" className="label">Category</label>
          <select id="ex-category" name="category" required className="input" defaultValue="other">
            {EXPENSE_CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {EXPENSE_CATEGORY_LABELS[value]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ex-amount" className="label">Amount (Rs)</label>
          <input
            id="ex-amount"
            name="amount"
            type="number"
            min={1}
            step={1}
            required
            className="input"
            placeholder="0"
          />
        </div>
      </div>
      <div>
        <label htmlFor="ex-spentOn" className="label">Date</label>
        <input
          id="ex-spentOn"
          name="spentOn"
          type="date"
          required
          defaultValue={today}
          className="input"
        />
      </div>
      <div>
        <label htmlFor="ex-note" className="label">Note (optional)</label>
        <input id="ex-note" name="note" maxLength={300} className="input" />
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <div className="flex justify-end gap-2 pt-1">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn" disabled={pending}>
            Cancel
          </button>
        )}
        <button type="submit" disabled={pending} className="btn btn-primary">
          {pending ? "Saving…" : "Add expense"}
        </button>
      </div>
    </form>
  );
}
