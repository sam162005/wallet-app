import mongoose from "mongoose";

const splitSchema = new mongoose.Schema({
  id: {
    type: String, // user_xxx OR guest_xxx
    required: true,
  },
  type: {
    type: String,
    enum: ["user", "guest"],
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
});

const expenseSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    splitType: {
      type: String,
      enum: ["equal", "exact", "percentage"],
      default: "equal",
    },

    paidBy: {
      id: {
        type: String, // user_xxx OR guest_xxx
        required: true,
      },
      type: {
        type: String,
        enum: ["user", "guest"],
        required: true,
      },
      name: {
        type: String,
        required: true,
      },
    },

    splits: {
      type: [splitSchema],
      validate: [(v) => v.length > 0, "Splits required"],
    },
  },
  { timestamps: true }
);

export default mongoose.model("Expense", expenseSchema);
