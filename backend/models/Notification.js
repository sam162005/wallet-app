import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true }, // clerkUserId
    title: String,
    message: String,
    type: {
      type: String,
      enum: ["owe", "paid", "expense", "screenshot", "payment"],
    },
    groupId: String,
    screenshot: String,
    from: String,
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
