// Helpers for reading text out of AI/agent results.

export function getTextContent(content) {
  if (typeof content === 'string') return content.trim();
  if (!Array.isArray(content)) return '';
  return content
    .filter((part) => part && (part.type === 'text' || typeof part.text === 'string'))
    .map((part) => part.text || '')
    .join('\n')
    .trim();
}

export function createUpstreamError() {
  const error = new Error('The AI service could not complete the request. Please try again.');
  error.status = 502;
  error.code = 'UPSTREAM_AI_ERROR';
  return error;
}

export function getFinalAgentText(result) {
  const messages = Array.isArray(result?.messages) ? result.messages : [];
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    const isAssistant =
      message?.type === 'ai' ||
      message?.role === 'assistant' ||
      message?.constructor?.name === 'AIMessage';
    if (isAssistant) {
      const text = getTextContent(message.content);
      if (text) return text;
    }
  }
  return '';
}
