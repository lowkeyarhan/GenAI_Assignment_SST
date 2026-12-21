export const AGENT_RECURSION_LIMIT = 12;

export function buildUserMessage(prompt) {
  return { messages: [{ role: 'user', content: prompt }] };
}
