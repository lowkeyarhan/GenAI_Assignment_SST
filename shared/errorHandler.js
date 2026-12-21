export function asyncRoute(handler) {
  return (request, response, next) => Promise.resolve(handler(request, response, next)).catch(next);
}

export function errorHandler(error, _request, response, _next) {
  if (error instanceof SyntaxError && 'body' in error) {
    return response
      .status(400)
      .json({
        error: { code: 'VALIDATION_ERROR', message: 'Request body must contain valid JSON.' }
      });
  }

  if (error?.type === 'entity.too.large') {
    return response
      .status(413)
      .json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body exceeds 100kb.' } });
  }

  if (error?.status === 502 || error?.code === 'UPSTREAM_AI_ERROR') {
    console.error('[request] Upstream operation failed:', error?.message || 'Unknown error');
    return response.status(502).json({
      error: {
        code: 'UPSTREAM_AI_ERROR',
        message: 'The AI service could not complete the request. Please try again.'
      }
    });
  }

  console.error('[request] Unexpected application error:', error?.message || 'Unknown error');
  return response.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected server error occurred.' }
  });
}
