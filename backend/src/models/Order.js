import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    category: { type: String, enum: ["solo", "couple", "vip"], required: true },
    pdfPath: { type: String, required: true },
    unitPrice: { type: Number, required: true },
    status: { type: String, enum: ["en_cours", "achete"], default: "en_cours" },
    code: { type: String, required: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    whatsapp: { type: String, required: true, trim: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    tickets: { type: [ticketSchema], default: [] },
    totalQty: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    meta: { type: Object },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
