import test from 'node:test';
import assert from 'node:assert/strict';
import { createCareerService, validateCareerRequest } from '../src/services/careerService.js';

const valid = {
  targetRole: 'Backend Developer',
  currentSkills: ['Java', 'SQL'],
  experienceLevel: 'Fresher',
  location: 'India'
};

test('validates a career profile and allows an empty skills array', () => {
  assert.equal(validateCareerRequest(valid), null);
  assert.equal(validateCareerRequest({ ...valid, currentSkills: [] }), null);
  assert.notEqual(validateCareerRequest({ ...valid, targetRole: ' ' }), null);
  assert.notEqual(validateCareerRequest({ ...valid, currentSkills: ['Java', ' '] }), null);
});

test('returns source URLs found in actual search-tool messages', async () => {
  const url = 'https://careers.example.com/backend-engineer';
  const searchResult = {
    results: [{ url, title: 'Backend role' }]
  };

  const service = createCareerService({
    agent: {
      invoke: async () => ({
        messages: [
          {
            type: 'tool',
            name: 'tavily_search',
            content: JSON.stringify(searchResult)
          },
          {
            type: 'ai',
            content: 'Here are the role requirements and a four-week plan.'
          }
        ]
      })
    }
  });

  const answer = await service.execute(valid);
  assert.match(answer, /four-week plan/);
  assert.ok(answer.includes(url));
});

test('does not trust a source link written only by the model', async () => {
  const service = createCareerService({
    agent: {
      invoke: async () => ({
        messages: [{ type: 'ai', content: 'Market data: https://fake.example/job' }]
      })
    }
  });

  const answer = await service.execute(valid);
  assert.match(answer, /No verifiable source URLs/);
  assert.doesNotMatch(answer, /fake\.example/);
});

test('maps agent failures to HTTP 502 errors', async () => {
  const service = createCareerService({
    agent: {
      invoke: async () => {
        throw new Error('provider failure');
      }
    }
  });

  await assert.rejects(() => service.execute(valid), { status: 502, code: 'UPSTREAM_AI_ERROR' });
});
