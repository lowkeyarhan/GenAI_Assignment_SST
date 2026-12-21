import { createAgent } from 'langchain';
import { EXPENSE_SYSTEM_PROMPT } from './prompt.js';
import { createExpenseTools } from './tools.js';

export function createExpenseAgent({ model, logger = console }) {
  return createAgent({
    model,
    tools: createExpenseTools({ logger }),
    systemPrompt: EXPENSE_SYSTEM_PROMPT
  });
}
