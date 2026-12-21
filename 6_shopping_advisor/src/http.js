export function validationError(message) {
  return { error: { code: 'VALIDATION_ERROR', message } };
}

export function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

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

export function asyncRoute(handler) {
  return (request, response, next) => Promise.resolve(handler(request, response, next)).catch(next);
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

export function collectToolSourceUrls(result) {
  const messages = Array.isArray(result?.messages) ? result.messages : [];
  const urls = new Set();
  for (const message of messages) {
    const isToolMessage =
      message?.type === 'tool' ||
      message?.role === 'tool' ||
      message?.constructor?.name === 'ToolMessage';

    if (!isToolMessage) continue;
    const content = getTextContent(message.content);
    try {
      const payload = JSON.parse(content);
      for (const item of payload?.results || []) {
        try {
          const url = new URL(item.url);
          if (url.protocol === 'https:' || url.protocol === 'http:') urls.add(url.href);
        } catch {
          /* Ignore malformed or non-URL result data. */
        }
      }
    } catch {
      /* A non-JSON tool result has no extractable source URLs. */
    }
  }
  return [...urls];
}

export function formatSourceAppendix(urls) {
  if (!urls.length) return '';
  const sourceLines = urls
    .slice(0, 8)
    .map((url) => `- ${url}`)
    .join('\n');
  return `\n\nSources retrieved during this request:\n${sourceLines}`;
}

export function stripModelGeneratedUrls(text) {
  return text
    .replace(/\[[^\]]+\]\((?:https?:\/\/)[^)]+\)/g, '')
    .replace(/https?:\/\/[^\s)]+/g, '[unverified URL omitted]');
}
