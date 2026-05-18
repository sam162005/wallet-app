import mongoose from "mongoose";

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    members: [
      {
        type: String, // Clerk userId
        required: true,
      },
    ],

    guests: [
      {
        guestId: String,
        name: String,
      },
    ],

    createdBy: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

groupSchema.index({ members: 1 });

export default mongoose.model("Group", groupSchema);
