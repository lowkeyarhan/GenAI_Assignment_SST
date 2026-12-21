// Helpers for reading text out of AI results and checking service inputs.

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
