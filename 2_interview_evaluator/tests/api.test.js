import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createInterviewController } from '../src/controllers/interviewController.js';
import { createInterviewRoutes } from '../src/routes/interviewRoutes.js';

function createTestApp(execute = async () => 'Test response.', validate = () => null) {
  const service = { validate, execute };
  const controller = createInterviewController({ service });
  const routes = createInterviewRoutes({ controller });
  return createApp({ routes });
}

test('returns interview feedback for a valid answer', async () => {
  const app = createTestApp(async () => 'Score: 7/10\nVerdict: Partially correct');
  const response = await request(app).post('/interview/evaluate').send({
    topic: 'JavaScript',
    difficulty: 'beginner',
    question: 'What is a closure?',
    candidateAnswer: 'Nested function.'
  });
  assert.equal(response.status, 200);
  assert.match(response.body.response, /Score/);
});

test('rejects invalid input before executing the service', async () => {
  let wasCalled = false;
  const app = createTestApp(
    async () => {
      wasCalled = true;
      return 'This should not be returned.';
    },
    () => 'topic is required'
  );
  const response = await request(app).post('/interview/evaluate').send({});
  assert.equal(response.status, 400);
  assert.equal(wasCalled, false);
});

test('returns a safe 502 response when the upstream service fails', async () => {
  const app = createTestApp(async () => {
    const error = new Error('private detail');
    error.status = 502;
    error.code = 'UPSTREAM_AI_ERROR';
    throw error;
  });
  const response = await request(app).post('/interview/evaluate').send({
    topic: 'JavaScript',
    difficulty: 'beginner',
    question: 'What is a closure?',
    candidateAnswer: 'Nested function.'
  });
  assert.equal(response.status, 502);
  assert.equal(response.body.error.code, 'UPSTREAM_AI_ERROR');
  assert.doesNotMatch(JSON.stringify(response.body), /private detail/);
});

test('rejects malformed JSON with HTTP 400', async () => {
  const app = createTestApp();
  const response = await request(app)
    .post('/interview/evaluate')
    .set('Content-Type', 'application/json')
    .send('{invalid');
  assert.equal(response.status, 400);
});
