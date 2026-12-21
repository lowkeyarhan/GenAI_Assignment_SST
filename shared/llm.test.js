import test from 'node:test';
import assert from 'node:assert/strict';
import { createLLM, loadLLMConfig, requireEnv } from './llm.js';

test('uses sensible defaults with only an API key', () => {
  const config = loadLLMConfig({ LLM_API_KEY: 'sk-test' });
  assert.equal(config.model, 'gpt-4o-mini');
  assert.equal(config.temperature, 0);
  assert.equal(config.maxTokens, 1200);
  assert.equal(config.timeout, 30000);
  assert.equal(config.maxRetries, 1);
  assert.equal(config.baseURL, undefined);
  assert.equal(config.extraParams, undefined);
});

test('reads every configurable value from the environment', () => {
  const config = loadLLMConfig({
    LLM_API_KEY: 'local-key',
    LLM_BASE_URL: 'http://localhost:11434/v1',
    LLM_MODEL: 'llama3.1',
    LLM_TEMPERATURE: '0.4',
    LLM_MAX_TOKENS: '512',
    LLM_TIMEOUT_MS: '10000',
    LLM_MAX_RETRIES: '3',
    LLM_EXTRA_PARAMS: '{"seed": 42}'
  });
  assert.equal(config.baseURL, 'http://localhost:11434/v1');
  assert.equal(config.model, 'llama3.1');
  assert.equal(config.temperature, 0.4);
  assert.equal(config.maxTokens, 512);
  assert.equal(config.timeout, 10000);
  assert.equal(config.maxRetries, 3);
  assert.deepEqual(config.extraParams, { seed: 42 });
});

test('allows a base URL without an API key (local servers)', () => {
  const config = loadLLMConfig({ LLM_BASE_URL: 'http://localhost:1234/v1' });
  assert.ok(config.apiKey.length > 0);
});

test('fails fast when neither key nor base URL is set', () => {
  assert.throws(() => loadLLMConfig({}), /LLM_API_KEY is required/);
});

test('rejects malformed numeric and JSON values', () => {
  assert.throws(
    () => loadLLMConfig({ LLM_API_KEY: 'k', LLM_TEMPERATURE: 'hot' }),
    /LLM_TEMPERATURE/
  );
  assert.throws(() => loadLLMConfig({ LLM_API_KEY: 'k', LLM_MAX_TOKENS: '1.5' }), /LLM_MAX_TOKENS/);
  assert.throws(
    () => loadLLMConfig({ LLM_API_KEY: 'k', LLM_MAX_RETRIES: '-1' }),
    /LLM_MAX_RETRIES/
  );
  assert.throws(
    () => loadLLMConfig({ LLM_API_KEY: 'k', LLM_EXTRA_PARAMS: '{nope' }),
    /LLM_EXTRA_PARAMS/
  );
  assert.throws(
    () => loadLLMConfig({ LLM_API_KEY: 'k', LLM_EXTRA_PARAMS: '[1,2]' }),
    /LLM_EXTRA_PARAMS/
  );
});

test('createLLM builds a client honouring the config (no network call)', () => {
  const model = createLLM(
    loadLLMConfig({ LLM_API_KEY: 'k', LLM_MODEL: 'llama3.1', LLM_TEMPERATURE: '0.4' })
  );
  assert.equal(typeof model.invoke, 'function');
  assert.equal(model.temperature, 0.4);
  assert.match(model.modelName || model.model, /llama3\.1/);
});

test('requireEnv returns present values and throws when missing', () => {
  process.env.EXAMPLE_SHARED_TEST_KEY = 'present';
  try {
    assert.equal(requireEnv('EXAMPLE_SHARED_TEST_KEY', 'Set it in the root .env.'), 'present');
  } finally {
    delete process.env.EXAMPLE_SHARED_TEST_KEY;
  }
  assert.throws(
    () => requireEnv('EXAMPLE_SHARED_TEST_KEY', 'Set it.'),
    /EXAMPLE_SHARED_TEST_KEY is required/
  );
});
