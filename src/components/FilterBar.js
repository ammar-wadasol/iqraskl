import Form from "next/form";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { CLASS_OPTIONS } from "@/lib/classes";

// GET form: filters live in the URL so they survive pagination and refresh.
export default function FilterBar({ action, filters, extra = {} }) {
  const resetKey = JSON.stringify(filters);

  return (
    <Form key={resetKey} action={action} className="card space-y-2 sm:space-y-3">
      {Object.entries(extra).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {filters.defaulters ? <input type="hidden" name="defaulters" value="1" /> : null}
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
          href={{ pathname: action, query: extra }}
          className="btn inline-flex size-10 shrink-0 items-center justify-center p-0"
          aria-label="Clear filters"
          title="Clear filters"
        >
          <X className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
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
        <div className="min-w-0">
          <label htmlFor="f-status" className="label">Status</label>
          <select id="f-status" name="status" defaultValue={filters.status} className="input">
            <option value="active">Active</option>
            <option value="left">Left school</option>
            <option value="all">All</option>
          </select>
        </div>
      </div>
    </Form>
  );
}
