import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';

function createTestApp(execute = async () => 'Test response.') {
  return createApp({
    service: {
      validate: () => null,
      execute
    }
  });
}

test('returns a career research summary for a valid profile', async () => {
  const app = createTestApp(async () => 'Research summary with sources.');
  const response = await request(app)
    .post('/career/analyze')
    .send({
      targetRole: 'Backend Developer',
      currentSkills: [],
      experienceLevel: 'Fresher',
      location: 'India'
    });
  assert.equal(response.status, 200);
  assert.match(response.body.response, /sources/);
});

test('rejects invalid input before executing the service', async () => {
  let wasCalled = false;
  const app = createApp({
    service: {
      validate: () => 'targetRole is required',
      execute: async () => {
        wasCalled = true;
        return 'This should not be returned.';
      }
    }
  });
  const response = await request(app)
    .post('/career/analyze')
    .send({});
  assert.equal(response.status, 400);
  assert.equal(wasCalled, false);
});

test('returns a safe 502 response when the upstream service fails', async () => {
  const app = createTestApp(async () => {
    throw new Error('private detail');
  });
  const response = await request(app)
    .post('/career/analyze')
    .send({
      targetRole: 'Backend Developer',
      currentSkills: [],
      experienceLevel: 'Fresher',
      location: 'India'
    });
  assert.equal(response.status, 502);
  assert.equal(response.body.error.code, 'UPSTREAM_AI_ERROR');
  assert.doesNotMatch(JSON.stringify(response.body), /private detail/);
});

test('rejects malformed JSON with HTTP 400', async () => {
  const app = createTestApp();
  const response = await request(app)
    .post('/career/analyze')
    .set('Content-Type', 'application/json')
    .send('{invalid');
  assert.equal(response.status, 400);
});
