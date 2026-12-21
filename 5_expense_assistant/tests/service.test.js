import test from 'node:test';
import assert from 'node:assert/strict';
import { createExpenseService, validateExpenseRequest } from '../src/services/expenseService.js';

test('validates expense prompt', () => {
  assert.equal(validateExpenseRequest({ prompt: 'How much budget remains?' }), null);
  assert.notEqual(validateExpenseRequest({ prompt: ' ' }), null);
});

test('invokes the agent and extracts final response only', async () => {
  const service = createExpenseService({
    agent: {
      invoke: async () => ({
        messages: [
          { type: 'tool', content: '{"remaining":6500}' },
          { type: 'ai', content: 'You have ₹6,500 remaining.' }
        ]
      })
    }
  });
  assert.equal(
    await service.execute({ prompt: 'Budget remaining?' }),
    'You have ₹6,500 remaining.'
  );
});

test('maps failures to 502', async () => {
  const service = createExpenseService({
    agent: {
      invoke: async () => {
        throw new Error('private');
      }
    }
  });
  await assert.rejects(() => service.execute({ prompt: 'question' }), {
    status: 502,
    code: 'UPSTREAM_AI_ERROR'
  });
});
