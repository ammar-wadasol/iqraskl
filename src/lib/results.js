import "server-only";
import { isValidObjectId } from "mongoose";
import { connectDB } from "./db";
import { ResultExam } from "./models/ResultExam";
import { StudentResult } from "./models/StudentResult";
import { Student } from "./models/Student";
import { STUDENT_COLLATION, STUDENT_SORT } from "./data";
import { RESULT_TERMS } from "./result-constants";
import { gradeFromPercent, ordinal } from "./result-format";

export { RESULT_TERMS, gradeFromPercent, ordinal };

function subjectMaxMap(subjects) {
  return new Map(subjects.map((s) => [String(s._id), s.maxMarks]));
}

export function summarizeMarks(subjects, marks) {
  const maxById = subjectMaxMap(subjects);
  let obtained = 0;
  let possible = 0;
  let hasAny = false;
  const bySubject = new Map((marks || []).map((m) => [String(m.subject), m.obtained]));

  for (const subject of subjects) {
    const id = String(subject._id);
    const max = maxById.get(id) ?? 0;
    possible += max;
    if (bySubject.has(id)) {
      hasAny = true;
      obtained += Math.min(Math.max(bySubject.get(id) ?? 0, 0), max);
    }
  }

  const percent = possible > 0 && hasAny ? (obtained / possible) * 100 : null;
  return {
    obtained,
    possible,
    percent,
    hasAny,
    grade: gradeFromPercent(percent),
  };
}

function assignPositions(rows) {
  const ranked = [...rows].sort((a, b) => {
    const ap = a.summary.percent ?? -1;
    const bp = b.summary.percent ?? -1;
    if (bp !== ap) return bp - ap;
    return a.student.name.localeCompare(b.student.name);
  });

  // Dense ranking: ties share a place, next distinct score is +1 (1,1,1 → 2), not skipped (→ 4).
  let lastPercent = null;
  let lastPosition = 0;
  ranked.forEach((row) => {
    if (!row.summary.hasAny) {
      row.position = null;
      return;
    }
    const percent = row.summary.percent;
    if (percent === lastPercent) {
      row.position = lastPosition;
    } else {
      row.position = lastPosition + 1;
      lastPosition = row.position;
      lastPercent = percent;
    }
  });

  const withMarks = ranked.filter((r) => r.summary.hasAny).length;
  return { ranked, classSize: withMarks };
}

function toPlainExam(doc) {
  return {
    id: String(doc._id),
    className: doc.className,
    year: doc.year,
    term: doc.term,
    declaredOn: doc.declaredOn,
    subjects: (doc.subjects || []).map((s) => ({
      id: String(s._id),
      name: s.name,
      maxMarks: s.maxMarks,
    })),
    createdAt: doc.createdAt,
  };
}

export async function listResultExams() {
  await connectDB();
  const exams = await ResultExam.find({}).sort({ year: -1, className: 1, term: 1 }).lean();
  const counts = await StudentResult.aggregate([
    { $group: { _id: "$exam", students: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.students]));
  return exams.map((e) => ({
    ...toPlainExam(e),
    studentCount: countMap.get(String(e._id)) ?? 0,
  }));
}

export async function getResultExamDetail(id) {
  if (!isValidObjectId(id)) return null;
  await connectDB();
  const exam = await ResultExam.findById(id).lean();
  if (!exam) return null;

  const results = await StudentResult.find({ exam: id }).lean();
  const studentIds = results.map((r) => r.student);
  const students = await Student.find({ _id: { $in: studentIds } })
    .collation(STUDENT_COLLATION)
    .sort(STUDENT_SORT)
    .lean();
  const studentMap = new Map(students.map((s) => [String(s._id), s]));

  const rows = results
    .map((result) => {
      const student = studentMap.get(String(result.student));
      if (!student) return null;
      const summary = summarizeMarks(exam.subjects, result.marks);
      return {
        id: String(result._id),
        remarks: result.remarks || "",
        grade: result.grade || summary.grade,
        marks: Object.fromEntries(
          (result.marks || []).map((m) => [String(m.subject), m.obtained]),
        ),
        summary,
        student: {
          id: String(student._id),
          studentId: student.studentId,
          name: student.name,
          fatherName: student.fatherName,
          className: student.className,
        },
        position: null,
      };
    })
    .filter(Boolean);

  const { ranked, classSize } = assignPositions(rows);

  return {
    exam: toPlainExam(exam),
    classSize,
    rows: ranked,
  };
}

export async function getStudentCertificateData(examId, studentId) {
  const detail = await getResultExamDetail(examId);
  if (!detail) return null;
  const row = detail.rows.find((r) => r.student.id === studentId);
  if (!row) return null;
  return {
    exam: detail.exam,
    classSize: detail.classSize,
    row,
  };
}
