import { createAgent } from 'langchain';
import { HELPDESK_SYSTEM_PROMPT } from './prompt.js';
import { createUniversityInformationTool } from './tools.js';

export function createHelpdeskAgent({ model, lookup, logger = console }) {
  const universityTool = createUniversityInformationTool({ lookup, logger });
  return createAgent({ model, tools: [universityTool], systemPrompt: HELPDESK_SYSTEM_PROMPT });
}
