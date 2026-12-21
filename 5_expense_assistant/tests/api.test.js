import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createExpenseController } from '../src/controllers/expenseController.js';
import { createExpenseRoutes } from '../src/routes/expenseRoutes.js';

function createTestApp(execute = async () => 'Test response.', validate = () => null) {
  const service = { validate, execute };
  const controller = createExpenseController({ service });
  const routes = createExpenseRoutes({ controller });
  return createApp({ routes });
}

test('returns an expense summary for a valid question', async () => {
  const app = createTestApp(async () => 'Shopping is the highest category at ₹5,500.');
  const response = await request(app)
    .post('/expenses/chat')
    .send({ prompt: 'Where am I spending most?' });
  assert.equal(response.status, 200);
  assert.match(response.body.response, /₹5,500/);
});

test('rejects invalid input before executing the service', async () => {
  let wasCalled = false;
  const app = createTestApp(
    async () => {
      wasCalled = true;
      return 'This should not be returned.';
    },
    () => 'prompt is required'
  );
  const response = await request(app).post('/expenses/chat').send({});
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
    .post('/expenses/chat')
    .send({ prompt: 'Where am I spending most?' });
  assert.equal(response.status, 502);
  assert.equal(response.body.error.code, 'UPSTREAM_AI_ERROR');
  assert.doesNotMatch(JSON.stringify(response.body), /private detail/);
});

test('rejects malformed JSON with HTTP 400', async () => {
  const app = createTestApp();
  const response = await request(app)
    .post('/expenses/chat')
    .set('Content-Type', 'application/json')
    .send('{invalid');
  assert.equal(response.status, 400);
});
