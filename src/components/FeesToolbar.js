import Form from "next/form";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Printer, Search, X } from "lucide-react";
import FeesMoreFilters from "@/components/FeesMoreFilters";
import { CLASS_OPTIONS } from "@/lib/classes";
import { MONTHS, monthLabel } from "@/lib/format";

function feesParams({ filters, year, unpaidMonth }) {
  const params = new URLSearchParams();
  if (filters.name) params.set("name", filters.name);
  if (filters.studentId) params.set("studentId", filters.studentId);
  if (filters.fatherName) params.set("fatherName", filters.fatherName);
  if (filters.className) params.set("className", filters.className);
  if (filters.status) params.set("status", filters.status);
  params.set("year", String(year));
  if (unpaidMonth) params.set("unpaidMonth", String(unpaidMonth));
  return params;
}

function feesHref({ filters, year, unpaidMonth }) {
  const qs = feesParams({ filters, year, unpaidMonth }).toString();
  return qs ? `/fees?${qs}` : "/fees";
}

function challansHref({ filters, year }) {
  const params = feesParams({ filters, year, unpaidMonth: null });
  params.delete("unpaidMonth");
  const qs = params.toString();
  return qs ? `/fees/challans/pdf?${qs}` : "/fees/challans/pdf";
}

function shiftMonth(year, month, delta) {
  const index = year * 12 + (month - 1) + delta;
  return {
    year: Math.floor(index / 12),
    month: (index % 12) + 1,
  };
}

export default function FeesToolbar({ filters, year, focusMonth, unpaidCount }) {
  const prev = shiftMonth(year, focusMonth, -1);
  const next = shiftMonth(year, focusMonth, 1);
  const clearHref = feesHref({
    filters: { name: "", studentId: "", fatherName: "", className: "", status: "active" },
    year,
    unpaidMonth: null,
  });
  const allMonthsHref = feesHref({ filters, year, unpaidMonth: null });
  const resetKey = JSON.stringify({ filters, year });

  return (
    <div className="space-y-4">
      <Form key={resetKey} action="/fees" className="card space-y-2 sm:space-y-3">
        <input type="hidden" name="year" value={year} />
        <input type="hidden" name="status" value={filters.status} />
        {filters.unpaidMonth ? (
          <input type="hidden" name="unpaidMonth" value={filters.unpaidMonth} />
        ) : null}
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <label htmlFor="f-name" className="label">Student name</label>
            <input
              id="f-name"
              name="name"
              defaultValue={filters.name}
              className="input"
              placeholder="Search name"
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
            href={clearHref}
            className="btn inline-flex size-10 shrink-0 items-center justify-center p-0"
            aria-label="Clear filters"
            title="Clear filters"
          >
            <X className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="min-w-0">
            <label htmlFor="f-sid" className="label">Roll no</label>
            <input
              id="f-sid"
              name="studentId"
              defaultValue={filters.studentId}
              className="input"
              placeholder="Search roll no"
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="f-father" className="label">Father name</label>
            <input
              id="f-father"
              name="fatherName"
              defaultValue={filters.fatherName}
              className="input"
              placeholder="Search father name"
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="f-class" className="label">Class</label>
            <select id="f-class" name="className" defaultValue={filters.className || ""} className="input">
              <option value="">All classes</option>
              {CLASS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full items-center gap-1 sm:w-auto sm:gap-2">
          <Link
            href={feesHref({ filters, year: prev.year, unpaidMonth: prev.month })}
            className="btn min-w-0 flex-1 justify-center px-1.5 sm:flex-none sm:min-w-24 sm:px-3"
            title={`Unpaid in ${monthLabel(prev.year, prev.month)}`}
          >
            <ChevronLeft className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{MONTHS[prev.month - 1]}</span>
          </Link>

          <div className="flex min-w-0 flex-1 flex-col items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-2 text-center sm:min-w-40 sm:flex-none sm:px-4">
            <p className="truncate text-sm font-semibold text-emerald-900">
              {MONTHS[focusMonth - 1]}
              <span className="hidden sm:inline"> {year}</span>
            </p>
            <p className="hidden text-[11px] text-emerald-700 sm:block">
              {filters.unpaidMonth
                ? `${unpaidCount} unpaid / partial`
                : "Current month"}
            </p>
          </div>

          <Link
            href={feesHref({ filters, year: next.year, unpaidMonth: next.month })}
            className="btn min-w-0 flex-1 justify-center px-1.5 sm:flex-none sm:min-w-24 sm:px-3"
            title={`Unpaid in ${monthLabel(next.year, next.month)}`}
          >
            <span className="truncate">{MONTHS[next.month - 1]}</span>
            <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
          </Link>

          {filters.unpaidMonth ? (
            <Link href={allMonthsHref} className="btn shrink-0 px-2 text-xs sm:px-3">
              Show all
            </Link>
          ) : (
            <Link
              href={feesHref({ filters, year, unpaidMonth: focusMonth })}
              className="btn shrink-0 px-2 text-xs sm:px-3"
            >
              Unpaid only
            </Link>
          )}
        </div>

        <div className="hidden items-center gap-3 sm:flex">
          <a
            href={challansHref({ filters, year })}
            className="btn btn-primary"
            title="Download 4-up fee challans for students matching these filters"
          >
            <Printer className="size-4" aria-hidden="true" />
            Print challans
          </a>
          <FeesMoreFilters filters={filters} year={year} />
        </div>
      </div>
    </div>
  );
}
