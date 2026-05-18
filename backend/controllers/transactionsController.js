import Transaction from "../models/Transaction.js";

// Get transactions by user_id
export const getTransactions = async (req, res) => {
  try {
    const { user_id } = req.params;
    const transactions = await Transaction.find({ user_id });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch transactions", error });
  }
};

// Add new transaction
export const addTransaction = async (req, res) => {
  try {
    const { user_id, title, amount, category, note } = req.body;

    if (!user_id || !title || !amount || !category) {
      return res.status(400).json({ message: "All fields (user_id, title, amount, category) are required" });
    }

    const newTransaction = new Transaction({
      user_id,
      title,
      amount,
      category,
      note: note || ""
    });

    await newTransaction.save();

    res.status(201).json({ message: "Transaction added successfully", data: newTransaction });
  } catch (error) {
    res.status(500).json({ message: "Failed to add transaction", error });
  }
};

// Delete transaction by id
export const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedTransaction = await Transaction.findByIdAndDelete(id);
    if (!deletedTransaction) return res.status(404).json({ message: "Transaction not found" });

    res.json({ message: "Transaction deleted successfully", deleted: deletedTransaction });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete transaction", error });
  }
};

// Summary
export const getTransactionSummary = async (req, res) => {
  try {
    const { user_id } = req.params;

    const transactions = await Transaction.find({ user_id });

    let balance = 0;
    let income = 0;
    let expenses = 0;

    transactions.forEach((transaction) => {
      balance += transaction.amount;
      if (transaction.amount > 0) {
        income += transaction.amount;
      } else {
        expenses += Math.abs(transaction.amount);
      }
    });

    res.json({
      balance,
      income,
      expenses,
    });

  } catch (error) {
    res.status(500).json({ message: "Failed to fetch summary", error });
  }
};
