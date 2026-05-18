import { useState, useCallback } from "react";
import { API_URL } from "../constants/api";

export const useTransactions = (userId) => {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    balance: 0,
    income: 0,
    expenses: 0,
  });
  const [isLoading, setIsLoading] = useState(false);

  const fetchTransactions = useCallback(async () => {
    if (!userId) return;

    try {
      const res = await fetch(`${API_URL}/transactions/${userId}`);
      if (!res.ok) throw new Error("Failed to fetch transactions");
      const data = await res.json();
      setTransactions(data);
    } catch (err) {
      console.log("Transactions fetch failed");
    }
  }, [userId]);

  const fetchSummary = useCallback(async () => {
    if (!userId) return;

    try {
      const res = await fetch(`${API_URL}/transactions/summary/${userId}`);
      if (!res.ok) throw new Error("Failed to fetch summary");
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.log("Summary fetch failed");
    }
  }, [userId]);

  const deleteTransaction = useCallback(async (id) => {
    if (!userId) return;

    try {
      const res = await fetch(`${API_URL}/transactions/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error("Failed to delete transaction");
      // Remove from local state
      setTransactions((prev) => prev.filter((t) => t._id !== id));
      // Reload summary
      await fetchSummary();
    } catch (err) {
      console.log("Delete transaction failed");
      throw err;
    }
  }, [userId]);

  const loadData = useCallback(async () => {
    if (!userId) return;

    setIsLoading(true);
    try {
      await Promise.all([fetchTransactions(), fetchSummary()]);
    } finally {
      setIsLoading(false); // ✅ always stop loader
    }
  }, [fetchTransactions, fetchSummary, userId]);

  return {
    transactions,
    summary,
    isLoading,
    loadData,
    deleteTransaction,
  };
};
