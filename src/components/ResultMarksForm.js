"use client";

import Link from "next/link";
import { useActionState, useEffect, useEffectEvent } from "react";
import { useRouter } from "next/navigation";
import { Printer } from "lucide-react";
import { saveResultMarks } from "@/app/actions/results";
import { ordinal } from "@/lib/result-format";

export default function ResultMarksForm({ exam, rows, classSize }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveResultMarks, null);

  const refreshPage = useEffectEvent(() => {
    router.refresh();
  });

  useEffect(() => {
    if (state?.ok) refreshPage();
  }, [state]);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="examId" value={exam.id} />
      {state?.error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.error}
        </p>
      ) : null}
      {state?.ok ? (
        <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Marks saved. Positions updated.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          {rows.length} student{rows.length === 1 ? "" : "s"} · positions from entered marks (
          {classSize} ranked)
        </p>
        <div className="flex flex-wrap gap-2">
          <a href={`/results/${exam.id}/pdf`} className="btn">
            <Printer className="size-4" aria-hidden="true" />
            Print all certificates
          </a>
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? "Saving…" : "Save marks"}
          </button>
        </div>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="table-base w-max min-w-full">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-slate-50">Student</th>
              {exam.subjects.map((subject) => (
                <th key={subject.id} className="min-w-20 text-center">
                  <span className="block">{subject.name}</span>
                  <span className="text-[10px] font-normal text-slate-500">/{subject.maxMarks}</span>
                </th>
              ))}
              <th className="text-right">Total</th>
              <th className="text-right">%</th>
              <th className="text-center">Pos</th>
              <th className="min-w-28">Grade</th>
              <th className="min-w-40">Remarks</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={exam.subjects.length + 6} className="py-10 text-center text-slate-500">
                  No active students found for class {exam.className}.
                </td>
              </tr>
            ) : null}
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50">
                <td className="sticky left-0 z-10 bg-white">
                  <input type="hidden" name="resultId" value={row.id} />
                  <Link
                    href={`/students/${row.student.id}`}
                    className="font-medium text-emerald-700 hover:underline"
                  >
                    {row.student.name}
                  </Link>
                  <p className="text-xs text-slate-500">{row.student.fatherName}</p>
                  <p className="font-mono text-[10px] text-slate-400">{row.student.studentId}</p>
                </td>
                {exam.subjects.map((subject) => (
                  <td key={subject.id} className="!px-1">
                    <input
                      name={`mark_${row.id}_${subject.id}`}
                      type="number"
                      min={0}
                      max={subject.maxMarks}
                      step={1}
                      defaultValue={row.marks[subject.id] ?? ""}
                      className="input w-16 px-1 text-center"
                      placeholder="—"
                    />
                  </td>
                ))}
                <td className="text-right text-sm whitespace-nowrap">
                  {row.summary.hasAny
                    ? `${row.summary.obtained} / ${row.summary.possible}`
                    : "—"}
                </td>
                <td className="text-right text-sm">
                  {row.summary.percent != null ? row.summary.percent.toFixed(2) : "—"}
                </td>
                <td className="text-center text-sm font-medium">
                  {row.position ? ordinal(row.position) : "—"}
                </td>
                <td>
                  <input
                    name={`grade_${row.id}`}
                    defaultValue={row.grade}
                    className="input w-20"
                    placeholder="Auto"
                    maxLength={10}
                  />
                </td>
                <td>
                  <input
                    name={`remarks_${row.id}`}
                    defaultValue={row.remarks}
                    className="input min-w-36"
                    placeholder="Teacher remarks"
                    maxLength={500}
                  />
                </td>
                <td>
                  <a
                    href={`/results/${exam.id}/pdf?student=${row.student.id}`}
                    className="btn"
                    title="Print certificate"
                  >
                    <Printer className="size-3.5" aria-hidden="true" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </form>
  );
}
