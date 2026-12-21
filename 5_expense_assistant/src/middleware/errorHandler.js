import {
  internalErrorResponse,
  payloadTooLargeResponse,
  upstreamErrorResponse,
  validationError
} from '../views/responses.js';

export function errorHandler(error, _request, response, _next) {
  if (error instanceof SyntaxError && 'body' in error) {
    return response.status(400).json(validationError('Request body must contain valid JSON.'));
  }

  if (error?.type === 'entity.too.large') {
    return response.status(413).json(payloadTooLargeResponse());
  }

  if (error?.status === 502 || error?.code === 'UPSTREAM_AI_ERROR') {
    console.error('[request] Upstream operation failed:', error?.message || 'Unknown error');
    return response.status(502).json(upstreamErrorResponse());
  }

  console.error('[request] Unexpected application error:', error?.message || 'Unknown error');
  return response.status(500).json(internalErrorResponse());
}
