"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { createResultExam } from "@/app/actions/results";
import { CLASS_OPTIONS } from "@/lib/classes";
import { DEFAULT_RESULT_SUBJECTS, RESULT_TERMS } from "@/lib/result-constants";

export default function ResultExamForm({ today, year }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(createResultExam, null);
  const [subjects, setSubjects] = useState(DEFAULT_RESULT_SUBJECTS);

  const goToExam = useEffectEvent((id) => {
    router.push(`/results/${id}`);
  });

  useEffect(() => {
    if (state?.ok && state.id) goToExam(state.id);
  }, [state]);

  function updateSubject(index, field, value) {
    setSubjects((rows) =>
      rows.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  }

  function addSubject() {
    setSubjects((rows) => [...rows, { name: "", maxMarks: 100 }]);
  }

  function removeSubject(index) {
    setSubjects((rows) => rows.filter((_, i) => i !== index));
  }

  return (
    <form action={formAction} className="card space-y-4">
      {state?.error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.error}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="re-class" className="label">Class</label>
          <select id="re-class" name="className" required className="input" defaultValue="Nursery">
            {CLASS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="re-year" className="label">Year</label>
          <input
            id="re-year"
            name="year"
            type="number"
            min={2000}
            max={2100}
            required
            className="input"
            defaultValue={year}
          />
        </div>
        <div>
          <label htmlFor="re-term" className="label">Term</label>
          <select id="re-term" name="term" required className="input" defaultValue="2nd Term">
            {RESULT_TERMS.map((term) => (
              <option key={term} value={term}>
                {term}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="re-date" className="label">Result declaration date</label>
          <input
            id="re-date"
            name="declaredOn"
            type="date"
            required
            className="input"
            defaultValue={today}
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-semibold">Subjects</h2>
          <button type="button" className="btn" onClick={addSubject}>
            <Plus className="size-4" aria-hidden="true" />
            Add subject
          </button>
        </div>
        <p className="text-sm text-slate-500">
          These subjects apply to every student in the class. Max marks are used for totals and %.
        </p>
        <div className="overflow-x-auto rounded-md border border-slate-200">
          <table className="table-base">
            <thead>
              <tr>
                <th>Subject</th>
                <th className="w-28 text-right">Max marks</th>
                <th className="w-12" />
              </tr>
            </thead>
            <tbody>
              {subjects.map((subject, index) => (
                <tr key={index}>
                  <td>
                    <input
                      name="subjectName"
                      value={subject.name}
                      onChange={(e) => updateSubject(index, "name", e.target.value)}
                      className="input"
                      placeholder="Subject name"
                      required
                    />
                  </td>
                  <td>
                    <input
                      name="subjectMax"
                      type="number"
                      min={1}
                      value={subject.maxMarks}
                      onChange={(e) => updateSubject(index, "maxMarks", e.target.value)}
                      className="input text-right"
                      required
                    />
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                      aria-label="Remove subject"
                      onClick={() => removeSubject(index)}
                      disabled={subjects.length <= 1}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Creating…" : "Create result"}
        </button>
      </div>
    </form>
  );
}
