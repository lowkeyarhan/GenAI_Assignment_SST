import { ChatOpenAI } from '@langchain/openai';

// Create one client at startup and reuse it for every incoming request.
export function createModel(config) {
  return new ChatOpenAI({
    apiKey: config.apiKey,
    model: config.model,
    temperature: 0,
    maxTokens: 1_200,
    timeout: 30_000,
    maxRetries: 1
  });
}
