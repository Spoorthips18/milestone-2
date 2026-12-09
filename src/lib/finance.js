export function toPaise(amount) {
  const value = Number(amount);
  const paise = Math.round(value * 100);
  return Number.isFinite(paise) ? paise : 0;
}

export function sumExpensePaise(expenses) {
  return expenses.reduce((total, expense) => total + toPaise(expense.amount), 0);
}
