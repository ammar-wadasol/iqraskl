import { Schema, model, models } from "mongoose";

const markSchema = new Schema(
  {
    subject: { type: Schema.Types.ObjectId, required: true },
    obtained: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const studentResultSchema = new Schema(
  {
    exam: { type: Schema.Types.ObjectId, ref: "ResultExam", required: true },
    student: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    marks: { type: [markSchema], default: [] },
    remarks: { type: String, trim: true, default: "" },
    grade: { type: String, trim: true, default: "" },
  },
  { timestamps: true },
);

studentResultSchema.index({ exam: 1, student: 1 }, { unique: true });
studentResultSchema.index({ exam: 1 });

if (models.StudentResult) {
  delete models.StudentResult;
}

export const StudentResult = model("StudentResult", studentResultSchema);
