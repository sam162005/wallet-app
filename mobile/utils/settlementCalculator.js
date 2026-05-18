export const calculateSettlement = (expenses) => {
  const balanceMap = {};

  expenses.forEach(exp => {
    // Everyone owes their split
    exp.splits.forEach(split => {
      balanceMap[split.userId] =
        (balanceMap[split.userId] || 0) - split.amount;
    });

    // Person who paid gets credit
    balanceMap[exp.paidBy] =
      (balanceMap[exp.paidBy] || 0) + exp.amount;
  });

  return balanceMap;
};
