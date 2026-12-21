import { z } from 'zod';
import { createCareerAgent } from './agent.js';
import { buildUserMessage, AGENT_RECURSION_LIMIT } from '../../../shared/agentUtils.js';
import {
  getFinalAgentText,
  collectToolSourceUrls,
  formatSourceAppendix,
  stripModelGeneratedUrls,
  createUpstreamError
} from '../../../shared/aiText.js';

const requestSchema = z.object({
  targetRole: z.string().trim().min(1).max(120),
  currentSkills: z.array(z.string().trim().min(1).max(80)).max(60),
  experienceLevel: z.string().trim().min(1).max(80),
  location: z.string().trim().min(1).max(120)
});

export function validateCareerRequest(body) {
  const result = requestSchema.safeParse(body);
  return result.success ? null : result.error.issues[0]?.message || 'Invalid request body.';
}

export function createCareerService({
  model,
  tavilySearch,
  logger = console,
  agent: injectedAgent
}) {
  const agent = injectedAgent || createCareerAgent({ model, tavilySearch, logger });

  if (!agent || typeof agent.invoke !== 'function') {
    throw new TypeError('A LangChain agent with invoke() is required.');
  }

  return {
    validate: validateCareerRequest,

    async execute(payload) {
      try {
        const profile = requestSchema.parse(payload);
        const skills = profile.currentSkills.length
          ? profile.currentSkills.join(', ')
          : 'No listed skills yet';

        const userPrompt = `Research the current ${profile.targetRole} job market in ${profile.location}
for a ${profile.experienceLevel}.

Current skills: ${skills}

Identify existing strengths and skill gaps. Then create a practical four-week learning roadmap
and recommend two or three portfolio projects.`;

        const result = await agent.invoke(buildUserMessage(userPrompt), {
          recursionLimit: AGENT_RECURSION_LIMIT
        });

        const answer = getFinalAgentText(result);
        if (!answer) {
          throw new Error('Empty agent response.');
        }

        const sources = collectToolSourceUrls(result);
        const safeAnswer = stripModelGeneratedUrls(answer);

        if (!sources.length) {
          return [
            safeAnswer,
            'Research note: No verifiable source URLs were returned by the search tool.',
            'Current market claims could not be independently grounded.'
          ].join('\n\n');
        }

        return `${safeAnswer}${formatSourceAppendix(sources)}`;
      } catch {
        throw createUpstreamError();
      }
    }
  };
}
