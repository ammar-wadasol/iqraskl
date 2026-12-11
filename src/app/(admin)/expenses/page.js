import { Suspense } from "react";
import Link from "next/link";
import Form from "next/form";
import { Receipt, Search, X } from "lucide-react";
import ConfirmButton from "@/components/ConfirmButton";
import { AddExpenseButton } from "@/components/ExpenseActions";
import Loading from "@/components/Loading";
import Pagination from "@/components/Pagination";
import { deleteExpense } from "@/app/actions/expenses";
import { getToday } from "@/lib/dates";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_PAGE_SIZE,
  listExpenses,
  parseExpenseFilters,
} from "@/lib/expenses";
import { MONTHS, formatDate, formatMoney } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

export const metadata = { title: "Expenses · Iqra School Office" };

export default function ExpensesPage({ searchParams }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Expenses</h1>
        <Suspense fallback={null}>
          <AddExpenseHeader />
        </Suspense>
      </div>
      <Suspense fallback={<Loading label="Loading expenses…" />}>
        <ExpensesList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function AddExpenseHeader() {
  await requireAdmin();
  return <AddExpenseButton today={getToday().iso} />;
}

async function ExpensesList({ searchParams }) {
  await requireAdmin();
  const filters = parseExpenseFilters(await searchParams);
  const { expenses, total, page, pageCount, totalAmount } = await listExpenses(filters);
  const resetKey = JSON.stringify(filters);
  const yearOptions = Array.from({ length: 5 }, (_, i) => getToday().year - i);

  return (
    <>
      <Form key={resetKey} action="/expenses" className="card space-y-2 sm:space-y-3">
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <label htmlFor="ex-q" className="label">Search</label>
            <input
              id="ex-q"
              name="q"
              defaultValue={filters.q}
              className="input"
              placeholder="Title or note"
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary inline-flex size-10 shrink-0 items-center justify-center gap-1.5 p-0 sm:h-10 sm:w-auto sm:px-3"
            aria-label="Search"
            title="Search"
          >
            <Search className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </button>
          <Link
            href="/expenses"
            className="btn inline-flex size-10 shrink-0 items-center justify-center p-0"
            aria-label="Clear filters"
            title="Clear filters"
          >
            <X className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="min-w-0">
            <label htmlFor="ex-cat" className="label">Category</label>
            <select id="ex-cat" name="category" defaultValue={filters.category} className="input">
              <option value="">All</option>
              {EXPENSE_CATEGORIES.map((value) => (
                <option key={value} value={value}>
                  {EXPENSE_CATEGORY_LABELS[value]}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="ex-year" className="label">Year</label>
            <select id="ex-year" name="year" defaultValue={String(filters.year)} className="input">
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="ex-month" className="label">Month</label>
            <select id="ex-month" name="month" defaultValue={filters.month || ""} className="input">
              <option value="">All months</option>
              {MONTHS.map((label, i) => (
                <option key={label} value={i + 1}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Form>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <p>
          {total} expense{total === 1 ? "" : "s"}
          {filters.month
            ? ` in ${MONTHS[filters.month - 1]} ${filters.year}`
            : ` in ${filters.year}`}
        </p>
        <p className="font-medium text-red-700">Total {formatMoney(totalAmount)}</p>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="table-base">
          <thead>
            <tr>
              <th>Date</th>
              <th>Title</th>
              <th>Category</th>
              <th className="text-right">Amount</th>
              <th className="text-right">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {expenses.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-slate-500">
                  <Receipt className="mx-auto mb-2 size-8 text-slate-300" aria-hidden="true" />
                  No expenses match these filters.
                </td>
              </tr>
            )}
            {expenses.map((e) => (
              <tr key={e.id} className="hover:bg-slate-50">
                <td className="whitespace-nowrap">{formatDate(e.spentOn)}</td>
                <td className="font-medium text-slate-900">{e.title}</td>
                <td>{e.categoryLabel}</td>
                <td className="text-right font-medium text-red-700">{formatMoney(e.amount)}</td>
                <td className="text-right">
                  <form action={deleteExpense}>
                    <input type="hidden" name="expenseId" value={e.id} />
                    <ConfirmButton
                      message={`Delete expense “${e.title}”?`}
                      aria-label="Delete"
                    />
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        pathname="/expenses"
        query={{
          q: filters.q,
          category: filters.category,
          year: filters.year,
          month: filters.month || "",
        }}
        page={page}
        pageCount={pageCount}
        total={total}
        pageSize={EXPENSE_PAGE_SIZE}
      />
    </>
  );
}
