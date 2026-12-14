"use client";

export default function AdminError({ error, reset }) {
  return (
    <div className="card space-y-3">
      <h2 className="font-semibold text-red-700">Something went wrong</h2>
      <p className="text-sm text-slate-600">
        The data could not be loaded. Check the database connection and try again.
      </p>
      {error?.message ? (
        <p className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700">
          {error.message}
        </p>
      ) : null}
      {error?.digest ? (
        <p className="text-xs text-slate-400">Reference: {error.digest}</p>
      ) : null}
      <button type="button" onClick={reset} className="btn">Try again</button>
    </div>
  );
}
