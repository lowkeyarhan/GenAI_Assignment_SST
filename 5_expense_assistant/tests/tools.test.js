import test from 'node:test';
import assert from 'node:assert/strict';
import { createExpenseTools } from '../src/services/tools.js';

test('exposes four independently invokable deterministic tools', async () => {
  const logs = [];
  const tools = createExpenseTools({ logger: { info: (line) => logs.push(line) } });
  assert.equal(tools.length, 4);
  const total = await tools[0].invoke({});
  const food = await tools[1].invoke({ category: 'food' });
  const breakdown = await tools[2].invoke({});
  const budget = await tools[3].invoke({ proposedAmount: 8_000 });
  assert.equal(JSON.parse(total).totalExpenses, 13_500);
  assert.equal(JSON.parse(food).amount, 2_200);
  assert.equal(JSON.parse(breakdown).breakdown[0].category, 'shopping');
  assert.equal(JSON.parse(budget).overBudgetBy, 1_500);
  assert.equal(logs.length, 4);
});
