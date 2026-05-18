import Expense from "../models/Expense.js";
import Notification from "../models/Notification.js";

/* ================= ADD EXPENSE ================= */
export const addExpense = async (req, res) => {
  try {
    const {
      groupId,
      description,
      amount,
      paidBy,
      splits,
      splitType,
    } = req.body;

    /* ---------- VALIDATE SPLIT TOTAL ---------- */
    const totalSplit = splits.reduce(
      (sum, s) => sum + Number(s.amount),
      0
    );

    if (
      Number(totalSplit.toFixed(2)) !==
      Number(Number(amount).toFixed(2))
    ) {
      return res.status(400).json({
        message: "Split total does not match expense amount",
      });
    }

    /* ---------- CREATE EXPENSE ---------- */
    const expense = await Expense.create({
      groupId,
      description,
      amount,
      paidBy,
      splits,
      splitType,
    });

    /* ---------- CREATE NOTIFICATIONS ---------- */
    for (const split of splits) {
      if (
        split.type === "user" &&
        split.id !== paidBy.id
      ) {
        await Notification.create({
          userId: split.id,
          title: "You owe money 💸",
          message: `You owe ₹${Math.round(split.amount)} for ${description}`,
          type: "owe",
          groupId,
        });
      }
    }

    res.status(201).json(expense);
  } catch (err) {
    console.error("Add expense error:", err);
    res.status(500).json({ message: "Failed to add expense" });
  }
};

/* ================= GET GROUP EXPENSES ================= */
export const getGroupExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({
      groupId: req.params.groupId,
    }).sort({ createdAt: -1 });

    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch expenses" });
  }
};
