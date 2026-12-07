import { createAgent } from 'langchain';
import { SHOPPING_SYSTEM_PROMPT } from './prompt.js';
import { createShoppingTools } from './tools.js';
import { createMarketSearchTool } from './search-tool.js';

export function createShoppingAgent({ model, tavilySearch, logger = console }) {
  const tools = [
    ...createShoppingTools({ logger }),
    createMarketSearchTool({ tavilySearch, logger })
  ];
  return createAgent({ model, tools, systemPrompt: SHOPPING_SYSTEM_PROMPT });
}
