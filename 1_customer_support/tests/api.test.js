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

test('returns a generated support reply for valid input', async () => {
  const app = createTestApp(async () => 'A helpful support reply.');
  const response = await request(app)
    .post('/support/reply')
    .send({ customerName: 'Rahul', complaint: 'Damaged product', tone: 'professional' });
  assert.equal(response.status, 200);
  assert.equal(response.body.response, 'A helpful support reply.');
});

test('rejects invalid input before executing the service', async () => {
  let wasCalled = false;
  const app = createApp({
    service: {
      validate: () => 'complaint is required',
      execute: async () => {
        wasCalled = true;
        return 'This should not be returned.';
      }
    }
  });
  const response = await request(app).post('/support/reply').send({});
  assert.equal(response.status, 400);
  assert.equal(wasCalled, false);
});

test('returns a safe 502 response when the upstream service fails', async () => {
  const app = createTestApp(async () => {
    throw new Error('private detail');
  });
  const response = await request(app)
    .post('/support/reply')
    .send({ customerName: 'Rahul', complaint: 'Damaged product', tone: 'professional' });
  assert.equal(response.status, 502);
  assert.equal(response.body.error.code, 'UPSTREAM_AI_ERROR');
  assert.doesNotMatch(JSON.stringify(response.body), /private detail/);
});

test('rejects malformed JSON with HTTP 400', async () => {
  const app = createTestApp();
  const response = await request(app)
    .post('/support/reply')
    .set('Content-Type', 'application/json')
    .send('{invalid');
  assert.equal(response.status, 400);
});

test('exposes a lightweight health endpoint', async () => {
  const response = await request(createTestApp()).get('/health');
  assert.deepEqual(response.body, { status: 'ok' });
});
