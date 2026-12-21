import test from 'node:test';
import assert from 'node:assert/strict';
import { createHelpdeskService, validateHelpdeskRequest } from '../src/services/helpdeskService.js';

test('validates the helpdesk prompt', () => {
  assert.equal(validateHelpdeskRequest({ prompt: 'What is the attendance rule?' }), null);
  assert.notEqual(validateHelpdeskRequest({ prompt: ' ' }), null);
});

test('returns the final assistant message after a tool call', async () => {
  const service = createHelpdeskService({
    agent: {
      invoke: async (input, options) => {
        assert.equal(input.messages[0].content, 'What is the attendance rule?');
        assert.equal(options.recursionLimit, 12);

        return {
          messages: [
            { type: 'tool', content: '{"found":true}' },
            { type: 'ai', content: 'The minimum attendance is 75%.' }
          ]
        };
      }
    }
  });

  const answer = await service.execute({ prompt: 'What is the attendance rule?' });
  assert.equal(answer, 'The minimum attendance is 75%.');
});

test('maps agent errors to HTTP 502', async () => {
  const service = createHelpdeskService({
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
