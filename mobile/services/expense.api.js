import apiClient from "./apiClient";

/* ---------------- ADD EXPENSE ---------------- */
export const addExpense = async (payload) => {
  try {
    /**
     * payload example:
     * {
     *   groupId,
     *   description,
     *   amount,
     *   splitType,
     *   paidBy: { id, type, name },
     *   splits: [{ id, type, name, amount }]
     * }
     */
    const res = await apiClient.post("/expenses", payload);
    return res.data;
  } catch (err) {
    console.error(
      "Add expense failed:",
      err.response?.data || err.message
    );
    throw err;
  }
};

/* ---------------- GROUP EXPENSE HISTORY ---------------- */
export const fetchGroupExpenses = async (groupId) => {
  try {
    const res = await apiClient.get(`/expenses/group/${groupId}`);
    return res.data;
  } catch (err) {
    console.error(
      "Fetch expenses failed:",
      err.response?.data || err.message
    );
    throw err;
  }
};
