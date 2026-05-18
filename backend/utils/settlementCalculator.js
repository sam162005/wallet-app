export const calculateSettlement = (expenses) => {
  const balances = {}; // participantId → balance

  for (const expense of expenses) {
    // CREDIT payer
    balances[expense.paidBy.id] =
      (balances[expense.paidBy.id] || 0) + expense.amount;

    // DEBIT each participant
    expense.splits.forEach((s) => {
      balances[s.id] =
        (balances[s.id] || 0) - s.amount;
    });
  }

  return balances;
};
