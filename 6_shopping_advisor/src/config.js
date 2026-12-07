import 'dotenv/config';

const DEFAULT_PORT = 3006;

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

  const tavilyApiKey = env.TAVILY_API_KEY?.trim();
  if (!tavilyApiKey) {
    throw new Error('TAVILY_API_KEY is required for this project.');
  }

  const config = { apiKey, model, port, tavilyApiKey };
  return Object.freeze(config);
}
