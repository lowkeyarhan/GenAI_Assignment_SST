import 'dotenv/config';

const DEFAULT_PORT = 3001;

export function loadConfig(env = process.env) {
  const apiKey = env.OPENAI_API_KEY?.trim();
  const model = env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';
  const port = Number(env.PORT ?? DEFAULT_PORT);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is required. Copy .env.example to .env and configure it.');
  }

  const config = { apiKey, model, port };

  return Object.freeze(config);
}
