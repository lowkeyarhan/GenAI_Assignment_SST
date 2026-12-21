import { ChatOpenAI } from '@langchain/openai';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

export function loadRootEnv() {
  dotenv.config({ path: path.join(ROOT_DIR, '.env') });
}

function parseNumber(value, fallback, name) {
  if (value === undefined || value.trim() === '') return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`${name} must be a number, got "${value}". Fix it in the root .env.`);
  }
  return parsed;
}

function parseInteger(value, fallback, name, { min }) {
  const parsed = parseNumber(value, fallback, name);
  if (!Number.isInteger(parsed) || parsed < min) {
    throw new Error(
      `${name} must be an integer >= ${min}, got "${value}". Fix it in the root .env.`
    );
  }
  return parsed;
}

function parseExtraParams(value) {
  if (value === undefined || value.trim() === '') return undefined;
  let parsed;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error(
      'LLM_EXTRA_PARAMS must be a JSON object, e.g. {"seed": 42}. Fix it in the root .env.'
    );
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(
      'LLM_EXTRA_PARAMS must be a JSON object, e.g. {"seed": 42}. Fix it in the root .env.'
    );
  }
  return parsed;
}

export function loadLLMConfig(env = process.env) {
  const apiKey = env.LLM_API_KEY?.trim();
  const baseURL = env.LLM_BASE_URL?.trim() || undefined;

  if (!apiKey && !baseURL) {
    throw new Error(
      'LLM_API_KEY is required in the root .env (copy .env.example to .env). ' +
        'Set LLM_BASE_URL instead if your endpoint does not need a key.'
    );
  }

  return Object.freeze({
    apiKey: apiKey || 'local-not-needed',
    baseURL,
    model: env.LLM_MODEL?.trim() || 'gpt-4o-mini',
    temperature: parseNumber(env.LLM_TEMPERATURE, 0, 'LLM_TEMPERATURE'),
    maxTokens: parseInteger(env.LLM_MAX_TOKENS, 1200, 'LLM_MAX_TOKENS', {
      min: 1
    }),
    timeout: parseInteger(env.LLM_TIMEOUT_MS, 30000, 'LLM_TIMEOUT_MS', {
      min: 1
    }),
    maxRetries: parseInteger(env.LLM_MAX_RETRIES, 1, 'LLM_MAX_RETRIES', {
      min: 0
    }),
    extraParams: parseExtraParams(env.LLM_EXTRA_PARAMS)
  });
}

export function createLLM(config) {
  return new ChatOpenAI({
    apiKey: config.apiKey,
    model: config.model,
    temperature: config.temperature,
    maxTokens: config.maxTokens,
    timeout: config.timeout,
    maxRetries: config.maxRetries,
    ...(config.baseURL ? { configuration: { baseURL: config.baseURL } } : {}),
    ...(config.extraParams ? { modelKwargs: config.extraParams } : {})
  });
}

export function requireEnv(name, hint) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is required. ${hint}`);
  }
  return value;
}
