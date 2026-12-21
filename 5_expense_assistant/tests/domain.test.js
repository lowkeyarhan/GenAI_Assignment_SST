import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTotalExpenses,
  calculateCategoryExpenses,
  calculateExpenseBreakdown,
  calculateBudgetStatus
} from '../src/models/domain.js';

test('calculates the reference total', () => assert.equal(calculateTotalExpenses(), 13_500));

test('calculates category totals and handles unknown categories', () => {
  assert.deepEqual(calculateCategoryExpenses(' FOOD '), {
    found: true,
    category: 'food',
    amount: 2_200
  });
  assert.deepEqual(calculateCategoryExpenses('rent'), {
    found: false,
    category: 'rent',
    amount: 0
  });
});

test('returns descending category breakdown', () => {
  assert.deepEqual(calculateExpenseBreakdown(), [
    { category: 'shopping', amount: 5_500 },
    { category: 'food', amount: 2_200 },
    { category: 'entertainment', amount: 2_200 },
    { category: 'travel', amount: 1_800 },
    { category: 'utilities', amount: 1_800 }
  ]);
});

test('calculates remaining budget and proposed purchase exactly', () => {
  assert.deepEqual(calculateBudgetStatus(), {
    monthlyBudget: 20_000,
    totalExpenses: 13_500,
    remaining: 6_500
  });
  assert.deepEqual(calculateBudgetStatus(8_000), {
    monthlyBudget: 20_000,
    totalExpenses: 13_500,
    remaining: 6_500,
    proposedAmount: 8_000,
    affordable: false,
    overBudgetBy: 1_500,
    remainingAfterPurchase: -1_500
  });
  assert.throws(() => calculateBudgetStatus(0), /positive finite number/);
});
