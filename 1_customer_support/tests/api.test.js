import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createSupportController } from '../src/controllers/supportController.js';
import { createSupportRoutes } from '../src/routes/supportRoutes.js';

function createTestApp(execute = async () => 'Test response.', validate = () => null) {
  const service = { validate, execute };
  const controller = createSupportController({ service });
  const routes = createSupportRoutes({ controller });
  return createApp({ routes });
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
  const app = createTestApp(
    async () => {
      wasCalled = true;
      return 'This should not be returned.';
    },
    () => 'complaint is required'
  );
  const response = await request(app).post('/support/reply').send({});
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
