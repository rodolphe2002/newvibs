import mongoose from "mongoose";

const visitSchema = new mongoose.Schema(
  {
    day: { type: String, required: true, index: true }, // YYYY-MM-DD
    count: { type: Number, default: 0 },
  },
  { timestamps: true }
);

visitSchema.index({ day: 1 }, { unique: true });

export default mongoose.model("Visit", visitSchema);
