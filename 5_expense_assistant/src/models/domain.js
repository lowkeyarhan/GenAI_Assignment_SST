import { expenses, monthlyBudget } from './data.js';

export function calculateTotalExpenses(records = expenses) {
  return records.reduce((total, item) => total + item.amount, 0);
}

export function calculateCategoryExpenses(category, records = expenses) {
  const normalized = typeof category === 'string' ? category.trim().toLowerCase() : '';
  if (!normalized) return { found: false, category: normalized, amount: 0 };
  const matching = records.filter((item) => item.category.toLowerCase() === normalized);
  if (!matching.length) return { found: false, category: normalized, amount: 0 };
  const amount = matching.reduce((total, item) => total + item.amount, 0);
  return { found: true, category: normalized, amount };
}

export function calculateExpenseBreakdown(records = expenses) {
  const totals = records.reduce((groups, item) => {
    groups[item.category] = (groups[item.category] || 0) + item.amount;
    return groups;
  }, {});
  return Object.entries(totals)
    .map(([category, amount]) => ({ category, amount }))
    .sort((left, right) => right.amount - left.amount);
}

export function calculateBudgetStatus(proposedAmount, records = expenses, budget = monthlyBudget) {
  const totalExpenses = calculateTotalExpenses(records);
  const remaining = budget - totalExpenses;
  const result = { monthlyBudget: budget, totalExpenses, remaining };
  if (proposedAmount !== undefined) {
    if (!Number.isFinite(proposedAmount) || proposedAmount <= 0) {
      throw new RangeError('proposedAmount must be a positive finite number.');
    }
    result.proposedAmount = proposedAmount;
    result.affordable = proposedAmount <= remaining;
    result.overBudgetBy = Math.max(0, proposedAmount - remaining);
    result.remainingAfterPurchase = remaining - proposedAmount;
  }
  return result;
}
