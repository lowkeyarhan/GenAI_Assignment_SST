import test from 'node:test';
import assert from 'node:assert/strict';
import { asyncRoute, errorHandler } from './errorHandler.js';

function run(error) {
  const response = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
  const original = console.error;
  console.error = () => {};
  try {
    errorHandler(error, {}, response, () => {});
  } finally {
    console.error = original;
  }
  return response;
}

test('malformed JSON becomes a 400 validation error', () => {
  const error = new SyntaxError('bad json');
  error.body = '{invalid';
  const response = run(error);
  assert.equal(response.statusCode, 400);
  assert.equal(response.body.error.code, 'VALIDATION_ERROR');
});

test('oversized body becomes a 413', () => {
  const response = run({ type: 'entity.too.large' });
  assert.equal(response.statusCode, 413);
  assert.equal(response.body.error.code, 'PAYLOAD_TOO_LARGE');
});

test('tagged upstream failures become a safe 502', () => {
  const byStatus = run(Object.assign(new Error('provider secret'), { status: 502 }));
  assert.equal(byStatus.statusCode, 502);
  assert.equal(byStatus.body.error.code, 'UPSTREAM_AI_ERROR');
  assert.doesNotMatch(JSON.stringify(byStatus.body), /provider secret/);

  const byCode = run(Object.assign(new Error('provider secret'), { code: 'UPSTREAM_AI_ERROR' }));
  assert.equal(byCode.statusCode, 502);
});

test('unexpected errors become a safe 500', () => {
  const response = run(new Error('boom'));
  assert.equal(response.statusCode, 500);
  assert.equal(response.body.error.code, 'INTERNAL_ERROR');
  assert.doesNotMatch(JSON.stringify(response.body), /boom/);
});

test('asyncRoute forwards rejections to next', async () => {
  const failure = new Error('kaboom');
  let forwarded = null;
  const handler = asyncRoute(async () => {
    throw failure;
  });
  await handler({}, {}, (error) => {
    forwarded = error;
  });
  assert.equal(forwarded, failure);
});
