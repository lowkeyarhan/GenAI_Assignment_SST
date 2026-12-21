import test from 'node:test';
import assert from 'node:assert/strict';
import { createShoppingService, validateShoppingRequest } from '../src/services/shoppingService.js';

test('validates the shopping prompt', () => {
  assert.equal(validateShoppingRequest({ prompt: 'Find a laptop under 60000' }), null);
  assert.notEqual(validateShoppingRequest({ prompt: ' ' }), null);
});

test('adds source URLs only when they come from a search-tool result', async () => {
  const url = 'https://shop.example.com/asus-vivobook';
  const searchResult = { results: [{ url }] };

  const service = createShoppingService({
    agent: {
      invoke: async () => ({
        messages: [
          {
            type: 'tool',
            name: 'tavily_market_search',
            content: JSON.stringify(searchResult)
          },
          {
            type: 'ai',
            content: 'The store product is ₹55,000. External results vary by configuration.'
          }
        ]
      })
    }
  });

  const answer = await service.execute({ prompt: 'Compare online' });
  assert.match(answer, /₹55,000/);
  assert.ok(answer.includes(url));
});

test('returns the final answer for an internal-only product lookup', async () => {
  const answerText = 'The MacBook Air is ₹90,000 in the store catalogue.';
  const service = createShoppingService({
    agent: {
      invoke: async () => ({
        messages: [{ type: 'ai', content: answerText }]
      })
    }
  });

  assert.equal(await service.execute({ prompt: 'Price of MacBook Air?' }), answerText);
});

test('maps agent failures to HTTP 502', async () => {
  const service = createShoppingService({
    agent: {
      invoke: async () => {
        throw new Error('private provider detail');
      }
    }
  });

  await assert.rejects(() => service.execute({ prompt: 'test' }), {
    status: 502,
    code: 'UPSTREAM_AI_ERROR'
  });
});
