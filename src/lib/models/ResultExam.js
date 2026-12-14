import { Schema, model, models } from "mongoose";
import { RESULT_TERMS } from "../result-constants";

export { RESULT_TERMS };

const subjectSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    maxMarks: { type: Number, required: true, min: 1 },
  },
  { _id: true },
);

const resultExamSchema = new Schema(
  {
    className: { type: String, required: true, trim: true },
    year: { type: Number, required: true, min: 2000, max: 2100 },
    term: { type: String, enum: RESULT_TERMS, required: true },
    declaredOn: { type: Date, required: true },
    subjects: { type: [subjectSchema], default: [] },
  },
  { timestamps: true },
);

resultExamSchema.index({ className: 1, year: 1, term: 1 }, { unique: true });

if (models.ResultExam) {
  delete models.ResultExam;
}

export const ResultExam = model("ResultExam", resultExamSchema);
