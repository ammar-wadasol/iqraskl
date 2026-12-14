import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Loading from "@/components/Loading";
import ResultMarksForm from "@/components/ResultMarksForm";
import { formatDate } from "@/lib/format";
import { getResultExamDetail } from "@/lib/results";
import { requireAdmin } from "@/lib/session";

export const metadata = { title: "Class result · Iqra School Office" };

export default function ResultDetailPage({ params }) {
  return (
    <Suspense fallback={<Loading label="Loading class result…" />}>
      <ResultDetail params={params} />
    </Suspense>
  );
}

async function ResultDetail({ params }) {
  await requireAdmin();
  const { id } = await params;
  const detail = await getResultExamDetail(id);
  if (!detail) notFound();

  const { exam, rows, classSize } = detail;

  return (
    <>
      <Link href="/results" className="inline-flex items-center gap-1 text-sm text-emerald-700 hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Results
      </Link>
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">
          {exam.className} · {exam.term} {exam.year}
        </h1>
        <p className="text-sm text-slate-500">
          Declared {formatDate(exam.declaredOn)} · {exam.subjects.length} subjects
        </p>
      </div>
      <ResultMarksForm exam={exam} rows={rows} classSize={classSize} />
    </>
  );
}
