import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Loading from "@/components/Loading";
import ResultExamForm from "@/components/ResultExamForm";
import { getToday } from "@/lib/dates";
import { requireAdmin } from "@/lib/session";

export const metadata = { title: "New result · Iqra School Office" };

export default function NewResultPage() {
  return (
    <>
      <Link href="/results" className="inline-flex items-center gap-1 text-sm text-emerald-700 hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Results
      </Link>
      <h1 className="text-xl font-semibold">New class result</h1>
      <p className="text-sm text-slate-500">
        Choose class, term, and subjects. Active students in that class are added automatically for marks entry.
      </p>
      <Suspense fallback={<Loading label="Loading form…" />}>
        <NewResultForm />
      </Suspense>
    </>
  );
}

async function NewResultForm() {
  await requireAdmin();
  const today = getToday();
  return <ResultExamForm today={today.iso} year={today.year} />;
}
