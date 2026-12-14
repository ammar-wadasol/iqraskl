import { cookies } from "next/headers";
import { isValidObjectId } from "mongoose";
import { SESSION_COOKIE, verifyToken } from "@/lib/token";
import { getResultExamDetail, getStudentCertificateData } from "@/lib/results";
import { buildResultCertificatesPdf } from "@/lib/result-certificate";

export async function GET(request, { params }) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifyToken(token);
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  if (!isValidObjectId(id)) {
    return new Response("Not found", { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const studentId = (searchParams.get("student") || "").trim();

  let items = [];
  let filename = `result-${id}.pdf`;

  if (studentId) {
    if (!isValidObjectId(studentId)) {
      return new Response("Invalid student", { status: 400 });
    }
    const one = await getStudentCertificateData(id, studentId);
    if (!one) return new Response("Not found", { status: 404 });
    items = [one];
    filename = `certificate-${one.row.student.studentId}-${one.exam.year}.pdf`;
  } else {
    const detail = await getResultExamDetail(id);
    if (!detail) return new Response("Not found", { status: 404 });
    items = detail.rows
      .filter((row) => row.summary.hasAny)
      .map((row) => ({
        exam: detail.exam,
        classSize: detail.classSize,
        row,
      }));
    filename = `certificates-${detail.exam.className}-${detail.exam.term}-${detail.exam.year}.pdf`.replace(
      /\s+/g,
      "-",
    );
  }

  const bytes = await buildResultCertificatesPdf(items);
  return new Response(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
