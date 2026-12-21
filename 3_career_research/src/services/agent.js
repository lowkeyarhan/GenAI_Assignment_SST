import { createAgent } from 'langchain';
import { CAREER_SYSTEM_PROMPT } from './prompt.js';
import { createSearchTool } from './search-tool.js';

export function createCareerAgent({ model, tavilySearch, logger = console }) {
  const searchTool = createSearchTool({ tavilySearch, logger });
  return createAgent({
    model,
    tools: [searchTool],
    systemPrompt: CAREER_SYSTEM_PROMPT
  });
}
