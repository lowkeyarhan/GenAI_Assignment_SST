import { z } from 'zod';
import { createShoppingAgent } from './agent.js';
import { buildUserMessage, AGENT_RECURSION_LIMIT } from '../../../shared/agentUtils.js';
import {
  getFinalAgentText,
  collectToolSourceUrls,
  formatSourceAppendix,
  stripModelGeneratedUrls,
  createUpstreamError
} from '../../../shared/aiText.js';

const requestSchema = z.object({
  prompt: z.string().trim().min(1).max(4_000)
});

export function validateShoppingRequest(body) {
  const result = requestSchema.safeParse(body);
  return result.success ? null : result.error.issues[0]?.message || 'Invalid request body.';
}

export function createShoppingService({
  model,
  tavilySearch,
  logger = console,
  agent: injectedAgent
}) {
  const agent = injectedAgent || createShoppingAgent({ model, tavilySearch, logger });

  if (!agent || typeof agent.invoke !== 'function') {
    throw new TypeError('A LangChain agent with invoke() is required.');
  }

  return {
    validate: validateShoppingRequest,

    async execute(payload) {
      try {
        const { prompt } = requestSchema.parse(payload);
        const result = await agent.invoke(buildUserMessage(prompt), {
          recursionLimit: AGENT_RECURSION_LIMIT
        });

        const answer = getFinalAgentText(result);
        if (!answer) {
          throw new Error('Empty agent response.');
        }

        const sources = collectToolSourceUrls(result);
        const safeAnswer = stripModelGeneratedUrls(answer);

        return `${safeAnswer}${formatSourceAppendix(sources)}`;
      } catch {
        throw createUpstreamError();
      }
    }
  };
}
