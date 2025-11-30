import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    whatsapp: { type: String, required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

notificationSchema.index({ whatsapp: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);
