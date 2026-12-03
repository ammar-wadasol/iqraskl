import "server-only";
import { connectDB } from "./db";
import { getToday } from "./dates";
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_LABELS } from "./expense-categories";
import { Expense } from "./models/Expense";

export const EXPENSE_PAGE_SIZE = 30;
export { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_LABELS };

function text(value) {
  return typeof value === "string" ? value.trim().slice(0, 100) : "";
}

export function parseExpenseFilters(searchParams) {
  const page = Number.parseInt(searchParams.page, 10);
  const year = Number.parseInt(searchParams.year, 10);
  const month = Number.parseInt(searchParams.month, 10);
  const today = getToday();
  const category = text(searchParams.category);
  return {
    q: text(searchParams.q),
    category: EXPENSE_CATEGORIES.includes(category) ? category : "",
    year: year >= 2000 && year <= 2100 ? year : today.year,
    month: month >= 1 && month <= 12 ? month : "",
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

function buildExpenseQuery(filters) {
  const query = {};
  if (filters.category) query.category = filters.category;
  if (filters.q) {
    query.$or = [
      { title: { $regex: filters.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
      { note: { $regex: filters.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
    ];
  }

  const year = filters.year;
  if (filters.month) {
    const start = new Date(Date.UTC(year, filters.month - 1, 1));
    const end = new Date(Date.UTC(year, filters.month, 1));
    query.spentOn = { $gte: start, $lt: end };
  } else {
    const start = new Date(Date.UTC(year, 0, 1));
    const end = new Date(Date.UTC(year + 1, 0, 1));
    query.spentOn = { $gte: start, $lt: end };
  }
  return query;
}

function toPlain(doc) {
  return {
    id: String(doc._id),
    title: doc.title,
    category: doc.category,
    categoryLabel: EXPENSE_CATEGORY_LABELS[doc.category] || doc.category,
    amount: doc.amount,
    spentOn: doc.spentOn,
    note: doc.note || "",
    createdAt: doc.createdAt,
  };
}

export async function listExpenses(filters) {
  await connectDB();
  const query = buildExpenseQuery(filters);
  const total = await Expense.countDocuments(query);
  const pageCount = Math.max(Math.ceil(total / EXPENSE_PAGE_SIZE), 1);
  const page = Math.min(filters.page, pageCount);
  const docs = await Expense.find(query)
    .sort({ spentOn: -1, createdAt: -1 })
    .skip((page - 1) * EXPENSE_PAGE_SIZE)
    .limit(EXPENSE_PAGE_SIZE)
    .lean();

  const sumRows = await Expense.aggregate([
    { $match: query },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);

  return {
    expenses: docs.map(toPlain),
    total,
    page,
    pageCount,
    totalAmount: sumRows[0]?.total ?? 0,
  };
}

export async function getExpenseTotals() {
  await connectDB();
  const today = getToday();
  const monthStart = new Date(Date.UTC(today.year, today.month - 1, 1));
  const monthEnd = new Date(Date.UTC(today.year, today.month, 1));
  const yearStart = new Date(Date.UTC(today.year, 0, 1));
  const yearEnd = new Date(Date.UTC(today.year + 1, 0, 1));

  const [monthRow, yearRow] = await Promise.all([
    Expense.aggregate([
      { $match: { spentOn: { $gte: monthStart, $lt: monthEnd } } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Expense.aggregate([
      { $match: { spentOn: { $gte: yearStart, $lt: yearEnd } } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  return {
    thisMonth: monthRow[0]?.total ?? 0,
    thisYear: yearRow[0]?.total ?? 0,
  };
}
