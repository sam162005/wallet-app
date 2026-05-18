import mongoose from "mongoose";

const settlementSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },
    from: { type: String, required: true }, // debtor
    to: { type: String, required: true },   // creditor
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "paid", "manual", "screenshot"],
      default: "pending",
    },
    screenshot: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model("Settlement", settlementSchema);
