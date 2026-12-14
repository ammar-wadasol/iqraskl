import { Suspense } from "react";
import Link from "next/link";
import { ClipboardList, Plus } from "lucide-react";
import ConfirmButton from "@/components/ConfirmButton";
import Loading from "@/components/Loading";
import { deleteResultExam } from "@/app/actions/results";
import { listResultExams } from "@/lib/results";
import { formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

export const metadata = { title: "Results · Iqra School Office" };

export default function ResultsPage() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Results</h1>
        <Link href="/results/new" className="btn btn-primary">
          <Plus className="size-4" aria-hidden="true" />
          New class result
        </Link>
      </div>
      <Suspense fallback={<Loading label="Loading results…" />}>
        <ResultsList />
      </Suspense>
    </>
  );
}

async function ResultsList() {
  await requireAdmin();
  const exams = await listResultExams();

  return (
    <div className="card overflow-x-auto p-0">
      <table className="table-base">
        <thead>
          <tr>
            <th>Class</th>
            <th>Term</th>
            <th>Year</th>
            <th>Declared</th>
            <th className="text-right">Students</th>
            <th className="text-right">Subjects</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {exams.length === 0 ? (
            <tr>
              <td colSpan={7} className="py-10 text-center text-slate-500">
                <ClipboardList className="mx-auto mb-2 size-8 text-slate-300" aria-hidden="true" />
                No class results yet. Create one to enter marks and print certificates.
              </td>
            </tr>
          ) : null}
          {exams.map((exam) => (
            <tr key={exam.id} className="hover:bg-slate-50">
              <td>
                <Link href={`/results/${exam.id}`} className="font-medium text-emerald-700 hover:underline">
                  {exam.className}
                </Link>
              </td>
              <td>{exam.term}</td>
              <td>{exam.year}</td>
              <td>{formatDate(exam.declaredOn)}</td>
              <td className="text-right">{exam.studentCount}</td>
              <td className="text-right">{exam.subjects.length}</td>
              <td className="text-right">
                <div className="inline-flex items-center gap-2">
                  <Link href={`/results/${exam.id}`} className="btn text-xs">
                    Open
                  </Link>
                  <form action={deleteResultExam}>
                    <input type="hidden" name="examId" value={exam.id} />
                    <ConfirmButton
                      message={`Delete ${exam.className} ${exam.term} ${exam.year} and all marks?`}
                      aria-label="Delete"
                    />
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
