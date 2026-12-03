import { Schema, model, models } from "mongoose";
import { EXPENSE_CATEGORIES } from "../expense-categories";

export { EXPENSE_CATEGORIES };
export { EXPENSE_CATEGORY_LABELS } from "../expense-categories";

const expenseSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, enum: EXPENSE_CATEGORIES, required: true, default: "other" },
    amount: { type: Number, required: true, min: 0 },
    spentOn: { type: Date, required: true },
    note: { type: String, trim: true, default: "" },
  },
  { timestamps: true },
);

expenseSchema.index({ spentOn: -1 });
expenseSchema.index({ category: 1, spentOn: -1 });

if (models.Expense) {
  delete models.Expense;
}

export const Expense = model("Expense", expenseSchema);
