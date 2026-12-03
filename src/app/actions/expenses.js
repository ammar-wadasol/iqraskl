"use server";

import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { refresh } from "next/cache";
import { connectDB } from "@/lib/db";
import { parseISODate } from "@/lib/dates";
import { EXPENSE_CATEGORIES } from "@/lib/expense-categories";
import { Expense } from "@/lib/models/Expense";
import { requireAdmin } from "@/lib/session";
import {
  firstError,
  formValues,
  isoDate,
  optionalText,
  positiveAmount,
  requiredText,
} from "@/lib/validation";

const createSchema = z.object({
  title: requiredText("Title", 120),
  category: z
    .string()
    .refine((v) => EXPENSE_CATEGORIES.includes(v), "Choose a category."),
  amount: positiveAmount,
  spentOn: isoDate,
  note: optionalText(300),
});

export async function createExpense(_prevState, formData) {
  await requireAdmin();
  const parsed = createSchema.safeParse(
    formValues(formData, ["title", "category", "amount", "spentOn", "note"]),
  );
  if (!parsed.success) return { error: firstError(parsed) };
  const data = parsed.data;

  await connectDB();
  await Expense.create({
    title: data.title,
    category: data.category,
    amount: data.amount,
    spentOn: parseISODate(data.spentOn),
    note: data.note,
  });

  refresh();
  return { ok: true };
}

export async function deleteExpense(formData) {
  await requireAdmin();
  const id = String(formData.get("expenseId") ?? "");
  if (!isValidObjectId(id)) return;

  await connectDB();
  await Expense.deleteOne({ _id: id });
  refresh();
}
