"use server";

import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { refresh } from "next/cache";
import { connectDB } from "@/lib/db";
import { parseISODate } from "@/lib/dates";
import { CLASS_OPTIONS } from "@/lib/classes";
import { RESULT_TERMS } from "@/lib/result-constants";
import { ResultExam } from "@/lib/models/ResultExam";
import { StudentResult } from "@/lib/models/StudentResult";
import { Student } from "@/lib/models/Student";
import { requireAdmin } from "@/lib/session";
import { firstError, formValues, isoDate, optionalText } from "@/lib/validation";

const createSchema = z.object({
  className: z.string().refine((v) => CLASS_OPTIONS.includes(v), "Choose a class."),
  year: z.coerce.number().int().min(2000).max(2100),
  term: z.string().refine((v) => RESULT_TERMS.includes(v), "Choose a term."),
  declaredOn: isoDate,
});

function parseSubjects(formData) {
  const names = formData.getAll("subjectName").map((v) => String(v).trim());
  const maxes = formData.getAll("subjectMax").map((v) => Number(v));
  const subjects = [];
  for (let i = 0; i < names.length; i++) {
    if (!names[i]) continue;
    const maxMarks = maxes[i];
    if (!Number.isFinite(maxMarks) || maxMarks < 1) {
      return { error: `Enter max marks for “${names[i]}”.` };
    }
    subjects.push({ name: names[i].slice(0, 80), maxMarks: Math.round(maxMarks) });
  }
  if (subjects.length === 0) return { error: "Add at least one subject." };
  return { subjects };
}

export async function createResultExam(_prevState, formData) {
  try {
    await requireAdmin();
    const parsed = createSchema.safeParse(
      formValues(formData, ["className", "year", "term", "declaredOn"]),
    );
    if (!parsed.success) return { error: firstError(parsed) };

    const subjectsResult = parseSubjects(formData);
    if (subjectsResult.error) return { error: subjectsResult.error };

    await connectDB();
    const existing = await ResultExam.findOne({
      className: parsed.data.className,
      year: parsed.data.year,
      term: parsed.data.term,
    }).lean();
    if (existing) {
      return { error: "A result for this class, year, and term already exists." };
    }

    const exam = await ResultExam.create({
      className: parsed.data.className,
      year: parsed.data.year,
      term: parsed.data.term,
      declaredOn: parseISODate(parsed.data.declaredOn),
      subjects: subjectsResult.subjects,
    });

    const students = await Student.find({
      className: parsed.data.className,
      status: "active",
    })
      .select("_id")
      .lean();

    if (students.length > 0) {
      await StudentResult.insertMany(
        students.map((s) => ({
          exam: exam._id,
          student: s._id,
          marks: [],
          remarks: "",
          grade: "",
        })),
        { ordered: false },
      );
    }

    refresh();
    return { ok: true, id: String(exam._id) };
  } catch (error) {
    console.error("createResultExam failed", error);
    return { error: error?.message || "Could not create result. Try again." };
  }
}

export async function saveResultMarks(_prevState, formData) {
  await requireAdmin();
  const examId = String(formData.get("examId") ?? "");
  if (!isValidObjectId(examId)) return { error: "Invalid exam." };

  await connectDB();
  const exam = await ResultExam.findById(examId).lean();
  if (!exam) return { error: "Result not found." };

  const subjectIds = new Set(exam.subjects.map((s) => String(s._id)));
  const maxById = new Map(exam.subjects.map((s) => [String(s._id), s.maxMarks]));
  const resultIds = formData.getAll("resultId").map(String);

  for (const resultId of resultIds) {
    if (!isValidObjectId(resultId)) continue;
    const marks = [];
    for (const subjectId of subjectIds) {
      const raw = formData.get(`mark_${resultId}_${subjectId}`);
      if (raw == null || String(raw).trim() === "") continue;
      const obtained = Number(raw);
      if (!Number.isFinite(obtained) || obtained < 0) {
        return { error: "Marks must be zero or more." };
      }
      const max = maxById.get(subjectId) ?? 0;
      if (obtained > max) {
        return { error: `Marks cannot exceed max (${max}).` };
      }
      marks.push({ subject: subjectId, obtained: Math.round(obtained) });
    }
    const remarks = optionalText(500).parse(String(formData.get(`remarks_${resultId}`) ?? ""));
    const grade = optionalText(10).parse(String(formData.get(`grade_${resultId}`) ?? ""));
    await StudentResult.updateOne(
      { _id: resultId, exam: examId },
      { $set: { marks, remarks, grade } },
    );
  }

  refresh();
  return { ok: true };
}

export async function deleteResultExam(formData) {
  await requireAdmin();
  const id = String(formData.get("examId") ?? "");
  if (!isValidObjectId(id)) return;

  await connectDB();
  await StudentResult.deleteMany({ exam: id });
  await ResultExam.deleteOne({ _id: id });
  refresh();
}
