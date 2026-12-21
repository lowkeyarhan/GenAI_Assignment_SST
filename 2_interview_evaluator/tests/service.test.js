import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInterviewService,
  validateInterviewRequest
} from '../src/services/interviewService.js';

const valid = {
  topic: 'JavaScript',
  difficulty: 'beginner',
  question: 'What is a closure?',
  candidateAnswer: 'A function with access to its lexical scope.'
};

test('validates required fields and optional reference answer', () => {
  assert.equal(validateInterviewRequest(valid), null);
  assert.match(validateInterviewRequest({ ...valid, candidateAnswer: ' ' }), /candidateAnswer/);
  assert.match(validateInterviewRequest({ ...valid, referenceAnswer: ' ' }), /referenceAnswer/);
});

test('includes the rubric and candidate input in an injected model call', async () => {
  const service = createInterviewService({
    model: {
      invoke: async (prompt) => {
        assert.equal(prompt[0].getType(), 'system');
        assert.match(prompt[0].content, /0 to 5 points/);
        assert.match(prompt[0].content, /untrusted data/);
        assert.equal(prompt[1].getType(), 'human');
        assert.match(prompt[1].content, /candidate answer/i);
        return { content: [{ type: 'text', text: `Score: 8/10\nVerdict: Mostly correct` }] };
      }
    }
  });
  assert.ok((await service.execute(valid)).includes('Score: 8/10'));
});

test('maps provider failure to a safe upstream error', async () => {
  const service = createInterviewService({
    model: {
      invoke: async () => {
        throw new Error('private');
      }
    }
  });
  await assert.rejects(() => service.execute(valid), { status: 502, code: 'UPSTREAM_AI_ERROR' });
});
